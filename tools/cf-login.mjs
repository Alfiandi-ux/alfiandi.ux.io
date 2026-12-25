#!/usr/bin/env node
/**
 * Login Cloudflare lewat OAuth 2.0 Device Flow (RFC 8628).
 *
 * Dipakai karena wrangler tidak jalan di Termux/Android (workerd tidak
 * mendukung platform android-arm64). Token disimpan di
 * ~/.config/cloudflare/oauth.json (atau CF_TOKEN_FILE) dan otomatis
 * di-refresh oleh tools/cf-deploy.mjs.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";

const AUTH_BASE = process.env.CF_AUTH_BASE || "https://dash.cloudflare.com";
const CLIENT_ID = process.env.CF_CLIENT_ID || "cbca97e7-c331-4cdd-8fd8-e25a451b98bf";
const SCOPES = ["account:read", "user:read", "pages:write", "offline_access"];

const tokenFile =
  process.env.CF_TOKEN_FILE ||
  path.join(process.env.XDG_CONFIG_HOME || path.join(homedir(), ".config"), "cloudflare", "oauth.json");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function requestDevice() {
  const res = await fetch(`${AUTH_BASE}/oauth2/device/auth`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: CLIENT_ID, scope: SCOPES.join(" ") }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.device_code) {
    throw new Error(`Gagal meminta kode perangkat: ${body.error_description || body.error || res.status}`);
  }
  return body;
}

async function main() {
  const device = await requestDevice();
  const verifyUrl = device.verification_uri_complete || device.verification_uri;
  const expiresIn = Math.min(Number(device.expires_in) || 300, 600);
  const interval = Math.max(Number(device.interval) || 5, 1);

  console.log("Buka tautan berikut di browser untuk mengizinkan akses Cloudflare:\n");
  console.log(`  ${verifyUrl}\n`);
  if (!device.verification_uri_complete) console.log(`  Kode: ${device.user_code}\n`);
  console.log(`Menunggu persetujuan (kedaluwarsa dalam ${Math.round(expiresIn / 60)} menit)...`);

  const deadline = Date.now() + expiresIn * 1000;
  let wait = interval;
  let first = true;
  while (Date.now() < deadline) {
    if (!first) await sleep(wait * 1000);
    first = false;

    const res = await fetch(`${AUTH_BASE}/oauth2/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:device_code",
        device_code: device.device_code,
        client_id: CLIENT_ID,
      }),
    }).catch(() => null);
    if (!res) continue;
    const body = await res.json().catch(() => ({}));

    if (body.access_token) {
      const data = {
        access_token: body.access_token,
        refresh_token: body.refresh_token,
        expires_at: Date.now() + (Number(body.expires_in) || 0) * 1000,
        scopes: typeof body.scope === "string" ? body.scope.split(" ") : SCOPES,
      };
      await mkdir(path.dirname(tokenFile), { recursive: true, mode: 0o700 });
      await writeFile(tokenFile, JSON.stringify(data, null, 2) + "\n", { mode: 0o600 });
      console.log(`Login berhasil. Token disimpan di ${tokenFile}`);
      return;
    }
    if (body.error === "authorization_pending") continue;
    if (body.error === "slow_down") {
      wait += 5;
      continue;
    }
    throw new Error(`Login gagal: ${body.error_description || body.error || "respons tidak dikenal"}`);
  }
  throw new Error("Kode perangkat kedaluwarsa. Jalankan ulang `npm run cf:login`.");
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
