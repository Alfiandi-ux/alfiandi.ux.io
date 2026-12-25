#!/usr/bin/env node
/**
 * Deploy situs statis ke Cloudflare Pages lewat Direct Upload API.
 *
 * Pengganti `wrangler pages deploy` untuk Termux/Android, karena wrangler
 * bergantung pada workerd yang tidak mendukung android-arm64.
 *
 * Autentikasi:
 *   1. CLOUDFLARE_API_TOKEN (opsional, butuh izin "Cloudflare Pages: Edit")
 *   2. Hasil `npm run cf:login` di ~/.config/cloudflare/oauth.json
 *
 * Pemakaian:
 *   npm run deploy
 *   node tools/cf-deploy.mjs --project alfiandi-ux-io --branch main
 */
import { execSync } from "node:child_process";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { blake3 } from "@noble/hashes/blake3";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const API_BASE = (process.env.CLOUDFLARE_API_BASE || "https://api.cloudflare.com/client/v4").replace(/\/$/, "");
const AUTH_BASE = process.env.CF_AUTH_BASE || "https://dash.cloudflare.com";
const CLIENT_ID = process.env.CF_CLIENT_ID || "cbca97e7-c331-4cdd-8fd8-e25a451b98bf";
const TOKEN_FILE =
  process.env.CF_TOKEN_FILE ||
  path.join(process.env.XDG_CONFIG_HOME || path.join(homedir(), ".config"), "cloudflare", "oauth.json");

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const MAX_BUCKET_SIZE = 40 * 1024 * 1024;
const MAX_BUCKET_FILES = 2000;

// Berkas yang tidak perlu (dan sebaiknya tidak) ikut terpublikasi.
const IGNORED_DIRS = new Set([".git", "node_modules", "tools", ".wrangler"]);
const IGNORED_FILES = new Set([
  ".gitignore",
  ".htmlvalidate.json",
  ".server.pid",
  ".DS_Store",
  "Thumbs.db",
  "README.md",
  "package.json",
  "package-lock.json",
  "start.sh",
]);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".pdf": "application/pdf",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".webmanifest": "application/manifest+json",
};

function parseArgs(argv) {
  const opts = { project: "alfiandi-ux-io", branch: "main", dir: ROOT, message: undefined, account: undefined };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => argv[++i];
    if (arg === "--project" || arg === "-p") opts.project = next();
    else if (arg === "--branch" || arg === "-b") opts.branch = next();
    else if (arg === "--dir" || arg === "-d") opts.dir = path.resolve(next());
    else if (arg === "--message" || arg === "-m") opts.message = next();
    else if (arg === "--account") opts.account = next();
    else if (arg === "--help" || arg === "-h") {
      console.log("Pemakaian: node tools/cf-deploy.mjs [--project nama] [--branch main] [--dir .] [--message teks] [--account id]");
      process.exit(0);
    } else {
      throw new Error(`Argumen tidak dikenal: ${arg}`);
    }
  }
  return opts;
}

const args = parseArgs(process.argv.slice(2));
const log = (...parts) => console.log(...parts);

function git(cmd) {
  try {
    return execSync(`git ${cmd}`, { cwd: ROOT, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "";
  }
}

async function saveToken(data) {
  await mkdir(path.dirname(TOKEN_FILE), { recursive: true, mode: 0o700 });
  await writeFile(TOKEN_FILE, JSON.stringify(data, null, 2) + "\n", { mode: 0o600 });
}

async function refreshOAuth(saved) {
  const res = await fetch(`${AUTH_BASE}/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: saved.refresh_token,
      client_id: CLIENT_ID,
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.access_token) {
    throw new Error(
      `Sesi Cloudflare kedaluwarsa dan gagal di-refresh (${body.error_description || body.error || res.status}). Jalankan: npm run cf:login`
    );
  }
  const updated = {
    access_token: body.access_token,
    refresh_token: body.refresh_token || saved.refresh_token,
    expires_at: Date.now() + (Number(body.expires_in) || 3600) * 1000,
    scopes: typeof body.scope === "string" ? body.scope.split(" ") : saved.scopes,
  };
  await saveToken(updated);
  return updated;
}

async function getToken() {
  if (process.env.CLOUDFLARE_API_TOKEN) return process.env.CLOUDFLARE_API_TOKEN;
  let saved;
  try {
    saved = JSON.parse(await readFile(TOKEN_FILE, "utf8"));
  } catch {
    throw new Error("Belum login ke Cloudflare. Jalankan dulu: npm run cf:login");
  }
  if (saved.access_token && saved.expires_at && saved.expires_at - 60_000 > Date.now()) return saved.access_token;
  if (!saved.refresh_token) throw new Error("Sesi Cloudflare tidak punya refresh token. Jalankan: npm run cf:login");
  log("Token Cloudflare kedaluwarsa, me-refresh...");
  return (await refreshOAuth(saved)).access_token;
}

async function api(pathname, { method = "GET", body, headers = {}, raw = false } = {}) {
  const res = await fetch(`${API_BASE}${pathname}`, { method, body, headers });
  const data = raw ? await res.arrayBuffer() : await res.json().catch(() => ({}));
  if (!res.ok || (data && data.success === false)) {
    const detail = (data && Array.isArray(data.errors) ? data.errors : [])
      .map((e) => (e.message ? `${e.message} (kode ${e.code})` : JSON.stringify(e)))
      .join("; ");
    const err = new Error(`Cloudflare API ${method} ${pathname} gagal: HTTP ${res.status}${detail ? " — " + detail : ""}`);
    err.status = res.status;
    err.codes = (data && data.errors ? data.errors : []).map((e) => e.code);
    throw err;
  }
  return raw ? data : data.result;
}

async function uploadApi(pathname, jwt, payload) {
  return api(pathname, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwt}` },
    body: JSON.stringify(payload),
  });
}

async function resolveAccount(token) {
  const wanted = args.account || process.env.CLOUDFLARE_ACCOUNT_ID;
  if (wanted) return wanted;
  const accounts = await api("/accounts?per_page=50", { headers: { Authorization: `Bearer ${token}` } });
  if (!accounts.length) throw new Error("Token tidak punya akses ke akun Cloudflare mana pun.");
  if (accounts.length === 1) return accounts[0].id;
  const list = accounts.map((a) => `  - ${a.name} (${a.id})`).join("\n");
  throw new Error(`Akun Cloudflare lebih dari satu. Pilih dengan --account <id> atau CLOUDFLARE_ACCOUNT_ID:\n${list}`);
}

async function ensureProject(token, accountId) {
  const base = `/accounts/${accountId}/pages/projects`;
  try {
    const project = await api(`${base}/${args.project}`, { headers: { Authorization: `Bearer ${token}` } });
    if (project.production_branch !== args.branch) {
      log(`Catatan: production branch proyek "${project.production_branch}", deploy ini memakai branch "${args.branch}".`);
    }
    return { project, created: false };
  } catch (err) {
    if (err.status !== 404) throw err;
  }
  const project = await api(base, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ name: args.project, production_branch: args.branch }),
  });
  return { project, created: true };
}

// `project.subdomain` dari API sudah berbentuk "nama.pages.dev".
function projectUrl(project) {
  const sub = project.subdomain || `${project.name}.pages.dev`;
  return `https://${sub.endsWith(".pages.dev") ? sub : `${sub}.pages.dev`}`;
}

function contentTypeFor(name) {
  return MIME[path.extname(name).toLowerCase()] || "application/octet-stream";
}

// Hash harus sama dengan yang dipakai wrangler: BLAKE3(base64 isi file + ekstensi), 32 hex pertama.
function hashAsset(buffer, name) {
  const extension = path.extname(name).slice(1);
  const digest = blake3.create().update(buffer.toString("base64")).update(extension).digest();
  return Buffer.from(digest).toString("hex").slice(0, 32);
}

async function collectFiles(dir, rel = "", files = []) {
  const entries = await readdir(path.join(dir, rel), { withFileTypes: true });
  for (const entry of entries) {
    const relPath = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (!rel && IGNORED_DIRS.has(entry.name)) continue;
      await collectFiles(dir, relPath, files);
    } else if (entry.isFile()) {
      if (IGNORED_FILES.has(relPath) || IGNORED_FILES.has(entry.name)) continue;
      const fullPath = path.join(dir, relPath);
      const content = await readFile(fullPath);
      if (content.length > MAX_FILE_SIZE) throw new Error(`File terlalu besar (>25 MiB): ${relPath}`);
      files.push({
        name: relPath,
        content,
        contentType: contentTypeFor(relPath),
        size: content.length,
        hash: hashAsset(content, relPath),
      });
    }
  }
  return files;
}

async function uploadFiles(files, accountId, projectName) {
  const tokenRes = await api(`/accounts/${accountId}/pages/projects/${projectName}/upload-token`, {
    headers: { Authorization: `Bearer ${apiToken}` },
  });
  const jwt = tokenRes.jwt;

  const missing = new Set(await uploadApi("/pages/assets/check-missing", jwt, { hashes: files.map((f) => f.hash) }));
  const pending = files.filter((f) => missing.has(f.hash)).sort((a, b) => b.size - a.size);
  const skipped = files.length - pending.length;
  log(`Berkas: ${files.length} total, ${pending.length} baru diunggah, ${skipped} sudah ada di cache.`);

  const buckets = [];
  for (const file of pending) {
    let bucket = buckets.find((b) => b.remaining >= file.size && b.files.length < MAX_BUCKET_FILES);
    if (!bucket) {
      bucket = { files: [], remaining: MAX_BUCKET_SIZE };
      buckets.push(bucket);
    }
    bucket.files.push(file);
    bucket.remaining -= file.size;
  }

  let done = 0;
  for (const bucket of buckets) {
    const payload = bucket.files.map((f) => ({
      key: f.hash,
      value: f.content.toString("base64"),
      metadata: { contentType: f.contentType },
      base64: true,
    }));
    await uploadApi("/pages/assets/upload", jwt, payload);
    done += bucket.files.length;
    log(`  terunggah ${done}/${pending.length}`);
  }
  if (pending.length || skipped) {
    await uploadApi("/pages/assets/upsert-hashes", jwt, { hashes: files.map((f) => f.hash) });
  }
  return Object.fromEntries(files.map((f) => [`/${f.name}`, f.hash]));
}

function buildForm(manifest) {
  const form = new FormData();
  form.append("manifest", JSON.stringify(manifest));
  form.append("branch", args.branch);
  const sha = git("rev-parse HEAD");
  const dirty = git("status --porcelain").length > 0;
  const message = args.message || git("log -1 --pretty=%s") || "Deploy dari tools/cf-deploy.mjs";
  form.append("commit_message", message);
  if (sha) form.append("commit_hash", sha);
  form.append("commit_dirty", String(dirty));
  return form;
}

async function waitForDeployment(accountId, deploymentId) {
  const headers = { Authorization: `Bearer ${apiToken}` };
  for (let i = 0; i < 20; i++) {
    const d = await api(`/accounts/${accountId}/pages/projects/${args.project}/deployments/${deploymentId}`, { headers });
    const status = d.latest_stage?.status;
    if (status === "success") return d;
    if (status === "failure" || status === "canceled") {
      throw new Error(`Deployment ${deploymentId} gagal (stage ${d.latest_stage?.name}: ${status}).`);
    }
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
  return null;
}

let apiToken = "";

async function main() {
  apiToken = await getToken();
  const accountId = await resolveAccount(apiToken);
  log(`Akun Cloudflare: ${accountId}`);

  const { project, created } = await ensureProject(apiToken, accountId);
  log(`${created ? "Proyek Pages dibuat" : "Memakai proyek Pages"}: ${project.name} (${projectUrl(project)})`);

  const files = await collectFiles(args.dir);
  if (!files.some((f) => f.name === "index.html")) {
    throw new Error(`index.html tidak ditemukan di ${args.dir}`);
  }
  const manifest = await uploadFiles(files, accountId, project.name);

  const deployment = await api(`/accounts/${accountId}/pages/projects/${project.name}/deployments`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiToken}` },
    body: buildForm(manifest),
  });

  log(`Deployment dibuat: ${deployment.id}`);
  log(`URL deployment : ${deployment.url}`);
  if (deployment.aliases?.length) log(`Alias          : ${deployment.aliases.join(", ")}`);
  const isProduction = deployment.environment === "production" || args.branch === project.production_branch;
  log(`URL produksi   : ${projectUrl(project)}`);

  const finalState = await waitForDeployment(accountId, deployment.id);
  log(finalState ? "Status         : sukses (live)" : "Status         : masih diproses, cek dashboard Cloudflare");
  if (isProduction) log("\nSelesai! Situs sudah tayang di Cloudflare Pages.");
}

main().catch((err) => {
  console.error(`\nGagal: ${err.message}`);
  process.exit(1);
});
