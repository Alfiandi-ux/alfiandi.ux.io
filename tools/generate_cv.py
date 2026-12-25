#!/usr/bin/env python3
"""Generate assets/cv.pdf for the portfolio site."""
from pathlib import Path
import os

from fpdf import FPDF

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "cv.pdf"

FONT_CANDIDATES = [
    Path(os.environ.get("CV_FONT_DIR", "")),
    Path("/data/data/com.termux/files/usr/share/fonts/TTF"),
    Path("/usr/share/fonts/truetype/dejavu"),
    Path("/usr/share/fonts/dejavu"),
    Path("/System/Library/Fonts"),
]
FONT_DIR = next((folder for folder in FONT_CANDIDATES if (folder / "DejaVuSans.ttf").exists()), None)
if FONT_DIR is None:
    raise SystemExit("Font DejaVu tidak ditemukan. Set CV_FONT_DIR ke folder font DejaVu.")
SANS = FONT_DIR / "DejaVuSans.ttf"
SANS_BOLD = FONT_DIR / "DejaVuSans-Bold.ttf"
SERIF = FONT_DIR / "DejaVuSerif.ttf"
SERIF_BOLD = FONT_DIR / "DejaVuSerif-Bold.ttf"

INK = (18, 20, 28)
MUTED = (92, 95, 112)
ACCENT = (109, 87, 184)
SOFT = (137, 139, 154)
LINE = (225, 225, 232)
PAPER = (252, 251, 254)
DARK = (10, 12, 20)
LIGHT_PURPLE = (196, 184, 255)


class CV(FPDF):
    def __init__(self):
        super().__init__(format="A4", unit="mm")
        self.set_auto_page_break(False)
        self.set_margins(13, 12, 13)
        self.add_font("Sans", "", str(SANS))
        self.add_font("Sans", "B", str(SANS_BOLD))
        self.add_font("Serif", "", str(SERIF))
        self.add_font("Serif", "B", str(SERIF_BOLD))

    def txt(self, x, y, text, size=8, color=INK, font="Sans", style="", char_space=0):
        self.set_font(font, style, size)
        self.set_text_color(*color)
        if char_space:
            self.set_char_spacing(char_space)
        self.text(x, y, text)
        if char_space:
            self.set_char_spacing(0)

    def wrapped(self, x, y, w, text, size=8, color=INK, font="Sans", style="", lh=1.45):
        self.set_font(font, style, size)
        self.set_text_color(*color)
        self.set_xy(x, y)
        self.multi_cell(w, size * lh * 0.3528, text, align="L")
        return self.get_y()

    def section(self, x, y, w, title, number):
        self.txt(x, y, number, 6.5, ACCENT, "Serif", "B")
        self.txt(x + 5.5, y, title.upper(), 7.2, INK, "Sans", "B", 0.7)
        self.set_draw_color(*LINE)
        self.set_line_width(0.25)
        self.line(x, y + 2.2, x + w, y + 2.2)
        return y + 7

    def rule(self, x, y, w, color=LINE):
        self.set_draw_color(*color)
        self.set_line_width(0.22)
        self.line(x, y, x + w, y)

    def pill(self, x, y, text, size=6.5):
        self.set_font("Sans", "B", size)
        w = self.get_string_width(text) + 5
        self.set_fill_color(244, 242, 250)
        self.rect(x, y, w, 4.6, style="F", round_corners=True, corner_radius=2.3)
        self.set_text_color(*MUTED)
        self.text(x + 2.5, y + 3.2, text)
        return x + w + 1.5

    def job(self, x, y, w, dates, role, company, body):
        self.txt(x, y, dates, 6.8, SOFT, "Sans", "", 0.2)
        self.txt(x + 24, y, role, 8.4, INK, "Sans", "B")
        self.set_font("Sans", "B", 8.4)
        role_w = self.get_string_width(role)
        self.txt(x + 25 + role_w, y, f" · {company}", 7.7, ACCENT, "Serif")
        y = self.wrapped(x + 24, y + 4.2, w - 24, body, 7.4, MUTED, lh=1.45)
        self.rule(x, y + 1.2, w)
        return y + 5


pdf = CV()
pdf.set_title("CV — Raka Pratama")
pdf.set_author("Raka Pratama")
pdf.set_subject("Curriculum Vitae — Product Designer & Creative Developer")
pdf.set_creator("rakapratama.studio")
pdf.set_keywords("product design, UI/UX, design systems, front-end, Bandung")
pdf.add_page()
pdf.set_fill_color(*PAPER)
pdf.rect(0, 0, 210, 297, "F")

# ---------- Header ----------
pdf.set_fill_color(*DARK)
pdf.rect(10, 10, 190, 37, style="F", round_corners=True, corner_radius=4)
pdf.set_fill_color(*LIGHT_PURPLE)
pdf.rect(10, 10, 2.2, 37, style="F", round_corners=True, corner_radius=1)

pdf.txt(18, 24, "RAKA", 25, (255, 255, 255), "Serif", "B", 0.2)
pdf.txt(48, 24, "PRATAMA", 25, LIGHT_PURPLE, "Serif", "B", 0.2)
pdf.txt(18.4, 31.5, "LEAD PRODUCT DESIGNER  ·  CREATIVE DEVELOPER", 7.2, (173, 171, 190), "Sans", "B", 1.0)
pdf.txt(18.4, 37.6, "Bandung, Indonesia  ·  open to select collaborations", 7, (130, 129, 148), "Sans")

# Contact block (right)
contact_x = 138
pdf.txt(contact_x, 21.5, "hello@rakapratama.studio", 7.2, (232, 230, 241), "Sans")
pdf.txt(contact_x, 26.4, "+62 812 3456 7890", 7.2, (184, 182, 198), "Sans")
pdf.txt(contact_x, 31.3, "rakapratama.studio", 7.2, (184, 182, 198), "Sans")
pdf.txt(contact_x, 36.2, "linkedin.com/in/rakapratama", 7.2, (184, 182, 198), "Sans")

# Decorative signal dots
for i, color in enumerate([(223, 255, 168), (148, 235, 255), (255, 183, 200)]):
    pdf.set_fill_color(*color)
    pdf.ellipse(191.5 - i * 4, 13.5, 1.8, 1.8, "F")

# ---------- Summary ----------
pdf.txt(13, 56, "PROFIL", 7.2, ACCENT, "Sans", "B", 1.0)
summary = (
    "Product designer dengan pengalaman delapan tahun membangun produk digital dari strategi hingga "
    "peluncuran. Saya bekerja di titik temu desain, sistem, dan kode — menerjemahkan masalah kompleks "
    "menjadi pengalaman yang jernih, hangat, dan terasa manusiawi."
)
pdf.wrapped(13, 61.5, 184, summary, 8.4, (48, 51, 63), lh=1.52)
pdf.rule(13, 79.5, 184)

# ---------- Layout ----------
left_x, left_w = 13, 55
right_x, right_w = 77, 120

# Left: contact
y = pdf.section(left_x, 87, left_w, "Kontak", "01")
contact_rows = [
    ("Email", "hello@rakapratama.studio"),
    ("Telepon", "+62 812 3456 7890"),
    ("Lokasi", "Bandung, Indonesia"),
    ("LinkedIn", "linkedin.com/in/rakapratama"),
    ("Instagram", "@rakapratama"),
]
for label, value in contact_rows:
    pdf.txt(left_x, y, label.upper(), 5.9, SOFT, "Sans", "B", 0.4)
    pdf.txt(left_x, y + 3.4, value, 6.9, INK, "Sans")
    y += 8.4

# Education
y = pdf.section(left_x, y + 1, left_w, "Pendidikan", "02")
pdf.txt(left_x, y, "2014 — 2018", 6.5, SOFT, "Sans", "B")
pdf.txt(left_x, y + 3.8, "S1 Desain Komunikasi Visual", 7.2, INK, "Sans", "B")
pdf.wrapped(left_x, y + 8.1, left_w, "Institut Teknologi Bandung. Fokus desain interaksi, tipografi, dan media digital.", 6.8, MUTED, lh=1.45)

# Expertise
y = pdf.section(left_x, 163, left_w, "Keahlian", "03")
skills = [
    "Product Strategy", "UI / UX Design", "Design Systems",
    "Prototyping", "Interaction Design", "Front-end",
    "Art Direction", "Motion Design", "User Research",
]
col_w = left_w / 2
for i, skill in enumerate(skills):
    cx = left_x + (i % 2) * col_w
    cy = y + (i // 2) * 5.2
    pdf.set_fill_color(*ACCENT)
    pdf.ellipse(cx, cy - 1.7, 1, 1, "F")
    pdf.txt(cx + 2.5, cy, skill, 6.4, (62, 65, 78), "Sans")

# Tools
y = pdf.section(left_x, y + 33, left_w, "Alat", "04")
pdf.wrapped(left_x, y, left_w, "Figma · React · TypeScript · GSAP · Framer · Webflow · Blender · Lightroom", 6.6, MUTED, lh=1.55)

# Languages
y = pdf.section(left_x, y + 16, left_w, "Bahasa", "05")
pdf.txt(left_x, y, "Indonesia", 6.7, INK, "Sans", "B")
pdf.txt(left_x + 31, y, "Native", 6.5, MUTED, "Sans")
pdf.txt(left_x, y + 4.5, "Inggris", 6.7, INK, "Sans", "B")
pdf.txt(left_x + 31, y + 4.5, "Profesional", 6.5, MUTED, "Sans")

# Right: experience
y = pdf.section(right_x, 87, right_w, "Pengalaman", "06")
y = pdf.job(
    right_x, y, right_w, "2023 — kini",
    "Lead Product Designer", "Studio Awan",
    "Memimpin arah desain untuk produk fintech dan cultural platform. Membangun design system lintas tiga produk dengan 120+ komponen, memimpin tim lintas fungsi, dan meningkatkan completion rate onboarding sebesar 34%."
)
y = pdf.job(
    right_x, y, right_w, "2020 — 2023",
    "Senior UI/UX Designer", "Karsa Labs",
    "Merancang pengalaman B2B dan consumer dengan fokus pada sistem dan aksesibilitas. Menyusun ulang arsitektur informasi platform analitik untuk 40.000+ pengguna dan memimpin 20+ sesi riset pengguna."
)
y = pdf.job(
    right_x, y, right_w, "2018 — 2020",
    "Front-end Developer", "Ruang Digital",
    "Membangun 18 website dan aplikasi web untuk brand, lembaga budaya, dan startup. Fokus pada performa, aksesibilitas, motion, dan komponen yang dapat digunakan kembali."
)

# Selected projects
y = pdf.section(right_x, y + 1, right_w, "Proyek pilihan", "07")
projects = [
    ("Loka Finance", "Product design lead untuk aplikasi investasi ritel. Riset, strategi, design system, dan peluncuran."),
    ("Ruang Baca", "Platform kurasi buku independen. Identitas digital, pengalaman membaca, dan sistem konten."),
    ("Awan Studio", "Website studio arsitektur dengan pengalaman visual berbasis gerak dan fotografi."),
    ("Pasar Pagi", "Inisiatif digital untuk UMKM lokal. Desain layanan, riset lapangan, dan prototipe."),
]
for name, desc in projects:
    pdf.txt(right_x, y, name, 7.3, INK, "Sans", "B")
    pdf.set_font("Sans", "B", 7.3)
    name_w = pdf.get_string_width(name)
    pdf.txt(right_x + name_w + 2, y, "—", 7.2, LINE)
    pdf.wrapped(right_x + name_w + 5, y - 0.2, right_w - name_w - 5, desc, 6.7, MUTED, lh=1.4)
    y += 8.3

# Recognition
y = pdf.section(right_x, y + 1, right_w, "Pengakuan", "08")
recognition = [
    "Gold — Indonesia Design Award, 2025",
    "Finalist — Asia Digital Craft, 2024",
    "Speaker — UX Indonesia Conference, 2024",
]
for item in recognition:
    pdf.set_fill_color(*ACCENT)
    pdf.ellipse(right_x, y - 1.7, 1, 1, "F")
    pdf.txt(right_x + 2.5, y, item, 6.7, (62, 65, 78), "Sans")
    y += 4.8

# ---------- Closing card ----------
pdf.set_fill_color(*DARK)
pdf.rect(10, 246, 190, 28, style="F", round_corners=True, corner_radius=4)
pdf.set_fill_color(*LIGHT_PURPLE)
pdf.rect(10, 246, 2.2, 28, style="F", round_corners=True, corner_radius=1)
pdf.txt(18, 256, "Mari membuat sesuatu yang terasa.", 13.5, (255, 255, 255), "Serif", "B")
pdf.txt(18, 263, "Terbuka untuk proyek produk, kolaborasi kreatif, dan workshop desain.", 7.0, (167, 165, 184), "Sans")
pdf.txt(18, 269, "hello@rakapratama.studio  ·  rakapratama.studio", 7.2, LIGHT_PURPLE, "Sans", "B")
pdf.set_fill_color(223, 255, 168)
pdf.ellipse(182, 252.8, 2.2, 2.2, "F")
pdf.txt(168, 258, "OPEN 2027", 6.2, (183, 181, 198), "Sans", "B", 0.6)
pdf.txt(168, 263, "Bandung, ID", 6.2, (128, 126, 146), "Sans")

# ---------- Footer ----------
pdf.rule(13, 283, 184)
pdf.txt(13, 288, "RAKA PRATAMA", 6.4, INK, "Sans", "B", 0.8)
pdf.txt(88, 288, "Portofolio & kontak lengkap: rakapratama.studio", 6.4, SOFT, "Sans")
pdf.txt(184, 288, "1 / 1", 6.2, SOFT, "Sans")

OUT.parent.mkdir(parents=True, exist_ok=True)
pdf.output(str(OUT))
print(f"Wrote {OUT} ({OUT.stat().st_size} bytes)")
