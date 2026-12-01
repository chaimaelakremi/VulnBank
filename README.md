<!-- ============================================================= -->
<h1 align="center">🏦 VulnBank</h1>
<p align="center"><em>A deliberately vulnerable banking web app for a university Secure Web course.</em></p>

---

> # ⚠️ INTENTIONALLY VULNERABLE — LOCAL LAB ONLY — DO NOT DEPLOY
>
> **VulnBank ships with real, exploitable security holes on purpose.** It is an
> educational security lab in the same category as **DVWA** and **OWASP Juice Shop**,
> meant to be attacked on `localhost` and then fixed, live, to demonstrate the mitigation.
>
> - **Every service binds to `127.0.0.1` only.** Never expose it to a network, a VM bridge, or the internet.
> - **Do not** put real data, real credentials, or real money anywhere near it.
> - **Do not** deploy it, containerize it for a shared host, or run it on a machine others can reach.
> - Running this where someone else can access it is equivalent to handing them a shell. You have been warned.

---

## What's inside

A polished, animated fintech UI (React + Vite + TypeScript + Tailwind, with components
adapted from the 21st.dev catalog and layout/motion from the UI/UX + MotionSites skills)
on top of an Express + MariaDB API. **13 vulnerability classes**, each with a working
**insecure** path and a **fixed** path, flipped **live** from an admin panel — no restart.

| # | Vulnerability | Flag key | Where |
|---|---------------|----------|-------|
| 1 | SQL injection (login + search/UNION) | `sqli` | Login, Statements search |
| 2 | Blind SQL injection (boolean/time) | `blind_sqli` | `/api/transactions/check` |
| 3 | Reflected + Stored XSS | `xss` | Support ticket replies |
| 4 | Command injection | `cmd_injection` | Admin → Server diagnostics |
| 5 | IDOR / broken access control | `idor` | Statements "open by ID" |
| 6 | CSRF | `csrf` | Transfer |
| 7 | JWT forgery (alg:none + weak secret) | `jwt` | Auth cookie |
| 8 | Mass assignment | `mass_assignment` | Profile (raw JSON) |
| 9 | SSRF | `ssrf` | Admin → Verify external account |
| 10 | SSTI → RCE | `ssti` | Admin → Report generator |
| 11 | Unrestricted file upload → webshell | `file_upload` | Profile → KYC upload |
| 12 | Race condition (double-spend) | `race` | Transfer |
| 13 | Security misconfiguration (CORS + headers) | `misconfig` | Global |

> **Default state: every flag is OFF (vulnerable).** Turn a flag ON to apply its fix.

---

## Stack

- **Database:** your existing local **MariaDB**, database `VulnBank` (config via `.env`).
- **Backend:** Node.js + Express, `mysql2`, `jsonwebtoken`, `nunjucks`, `multer`, `child_process`, server-side `fetch`.
- **Frontend:** React + Vite + TypeScript + Tailwind, `motion` (Framer Motion) for transitions.

---

## Setup

### 1. Database
Uses an existing MariaDB with a database named `VulnBank`. The lab connects with a
dedicated user (recommended over `root`):

```sql
CREATE USER IF NOT EXISTS 'vulnbank'@'localhost' IDENTIFIED BY 'vulnbank123';
GRANT ALL PRIVILEGES ON VulnBank.* TO 'vulnbank'@'localhost';
FLUSH PRIVILEGES;
```

### 2. Configure env
```bash
cp server/.env.example server/.env
# edit server/.env if your DB_USER/DB_PASS differ
```

Default `server/.env`:
```
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=vulnbank
DB_PASS=vulnbank123
DB_NAME=VulnBank
PORT=4000
```

### 3. Install, migrate, seed, run
```bash
npm run install:all     # installs server + client deps
npm run migrate         # runs database/schema.sql (idempotent)
npm run seed            # runs database/seed.sql: 3 users, accounts, transactions, flags (all OFF)
npm run dev             # starts API (127.0.0.1:4000) + web (127.0.0.1:5173)
```

> The database structure and seed data live as plain SQL in **[`database/`](./database/)**
> (`schema.sql`, `seed.sql`, `reset.sql`, `dump.sql`) — the source of truth. The npm scripts
> execute those files against the MariaDB in `server/.env`. See [`database/README.md`](./database/README.md).

Open **http://127.0.0.1:5173**.

> Prefer `make`? `make install && make migrate && make seed && make dev`.

### Reset between demos
```bash
npm run reset           # TRUNCATE all tables, re-seed, regenerate SOLUTIONS.md
```

---

## Seeded logins

| Email | Password | Role |
|-------|----------|------|
| `alice@vulnbank.local` | `password123` | user |
| `bob@vulnbank.local` | `hunter2` | user |
| `admin@vulnbank.local` | `admin123` | admin |

Passwords are stored with **weak unsalted MD5** on purpose (insecure mode).

---

## The security toggle

Log in as **admin** → **Admin** in the sidebar → **Security Settings**.
Each row is one vulnerability: **toggle OFF = vulnerable**, **ON = fixed**. Changes take
effect immediately (every request re-reads the flag from the DB). "Harden all" / "All
insecure" flip everything at once.

Via API:
```bash
# login admin (stores cookie)
curl -s -c jar.txt -H 'Content-Type: application/json' -X POST \
  http://127.0.0.1:4000/api/auth/login \
  --data-binary '{"email":"admin@vulnbank.local","password":"admin123"}'

# flip one flag (enabled:true = fixed)
curl -s -b jar.txt -H 'Content-Type: application/json' -X POST \
  http://127.0.0.1:4000/api/admin/security \
  --data-binary '{"key":"sqli","enabled":true}'
```

> ⚠ Flipping the **`jwt`** flag changes the signing secret, so sessions created while it
> was OFF become invalid. Just log in again after toggling it.

---

## Per-vuln demo scripts

Your full cheat-sheet (payloads + fixes) is in **[`SOLUTIONS.md`](./SOLUTIONS.md)** and on the
hidden **`/solutions`** page (log in, then visit `http://127.0.0.1:5173/solutions` — it is not
linked in the menu). A few quick ones:

**1 — SQLi auth bypass** (flag `sqli` OFF): on the login form, email
`' OR '1'='1' -- ` and any password → you're in as the first user. Flip `sqli` ON → "invalid credentials".

**3 — Stored XSS** (flag `xss` OFF): Support → reply with
`<img src=x onerror=alert(document.cookie)>` → it fires when the ticket is viewed. Flip ON → encoded + CSP.

**4 — Command injection** (flag `cmd_injection` OFF): Admin → Server diagnostics, host =
`127.0.0.1; id` → output includes `uid=…`. Flip ON → "invalid host".

**5 — IDOR** (flag `idor` OFF): Statements → "Open statement by account ID" = `2` (not yours)
→ you see someone else's activity. Flip ON → 403.

**8 — JWT forgery** (flag `jwt` OFF): forge `{"alg":"none"}.{"sub":3,"role":"admin"}.`
and set it as the `token` cookie → admin. Flip ON → rejected.

**9 — Mass assignment** (flag `mass_assignment` OFF): Profile → raw JSON
`{"role":"admin"}` → you're admin. Flip ON → role ignored.

**12 — Race / double-spend** (flag `race` OFF): fire many concurrent transfers of your full
balance faster than the first commits → balance goes negative. Flip ON → row lock blocks it:
```bash
for i in $(seq 1 10); do
  curl -s -b jar.txt -H 'Content-Type: application/json' -X POST \
    http://127.0.0.1:4000/api/transactions/transfer \
    --data-binary '{"from_account_id":1,"counterparty":"attacker","amount":8450}' &
done; wait
```

---

## Safety notes / external calls

- The **SSRF** feature (`/api/ssrf/verify-account`) is the **only** place the server makes an
  outbound request, and that is the point of the demo. In insecure mode it will fetch any URL,
  including internal ones like `http://127.0.0.1:4000/...` or cloud metadata IPs — which is
  exactly the vulnerability. In fixed mode it is restricted to an allow-list and blocks private ranges.
- Uploaded files land in `server/uploads/` (web-served) in insecure mode and `server/uploads_safe/`
  (not served) in fixed mode. Both are git-ignored.
- Everything binds to `127.0.0.1`. The dev server uses `strictPort` and host `127.0.0.1`.

---

## Project layout

```
database/ SQL source of truth: schema.sql, seed.sql, reset.sql, dump.sql (+ README)
server/   Express API, DB runner scripts, per-vuln logic (src/routes, src/vuln)
client/   React + Vite + TS + Tailwind UI (src/pages, src/components)
SOLUTIONS.md   generated attack+fix cheat-sheet
```

---

## The frontend — cinematic landing + app

A premium, animation-rich UI (dark/glassmorphism, teal–electric accent, display serif + sans).

**Routes**
- `/` — a full cinematic **landing page** (hero, trust marquee, overview, security, services gallery, numbers, footer) that leads into the app.
- `/` and `/tour` — an **immersive bank environment** (the homepage): one full-screen spatial scene you move through, not stacked cards. Mouse **look-around** parallax, **walk-through** navigation between 10 real-photo spaces (push-in transitions), interactive **objects** (ATM, desks, counters) that reveal their name on hover and open an in-place **detail panel** on click, a **wayfinder** to jump anywhere, and back/prev/next controls. Images are bundled under `client/public/tour/` (Unsplash, offline — swap any file to use your own photography). Components: `tour/Environment.tsx`, `tour/Navbar.tsx`, `tour/data.ts`.
- `/landing` — the earlier cinematic marketing landing page (kept, not primary).
- `/login` — animated split sign-in.
- `/app/*` — the banking app (dashboard, transfer, statements, support, profile, admin).
- `/solutions` — the hidden cheat-sheet.

**Motion & 3D**
- **Lenis** smooth inertia scroll, **Framer Motion** page/scroll reveals, a **custom cursor**, magnetic buttons, count-up numbers, animated underlines — all gated on `prefers-reduced-motion`.
- Real **WebGL 3D** (react-three-fiber + drei + postprocessing): a floating metallic bank card with a particle field in the landing/login hero, and a 3D accent on the dashboard. Lazy-loaded as a separate chunk, pixel-ratio capped, paused offscreen, and replaced by a static card under reduced motion.

**Reusable component kit** (`client/src/components/`)
- `landing/kit.tsx` — `GlassCard`, `Section`, `Rise`, `MagneticButton`, `Marquee`
- `landing/Nav.tsx`, `landing/Hero.tsx`, `landing/Gallery.tsx`, `landing/Footer.tsx`
- `motion.tsx` — `SmoothScroll`, `CustomCursor`, `Reveal`, `Stagger`, `Magnetic`, `CountUp`, `Aurora`, `Skeleton`
- `three/Scene3D.tsx` — the lazy 3D wrapper; `three/Card3D.tsx`, `Particles.tsx`, `CardScene.tsx`
- `ui.tsx` — `Button`, `Card`, `Field`, `TextArea`, `Badge`, `Spinner`

Reuse example:
```tsx
import { Section, Rise, GlassCard, MagneticButton } from '@/components/landing/kit';

<Section className="mt-28" stagger={0.1}>
  <Rise><h2 className="font-serif text-5xl">Your heading</h2></Rise>
  <Rise><GlassCard className="p-6">…</GlassCard></Rise>
  <MagneticButton to="/login">Open account</MagneticButton>
</Section>
```

**Swapping in real imagery.** The landing ships with self-contained gradient/mesh placeholders (no external calls — it stays offline). To use real photos/video, replace the marked blocks:
- Hero media — `client/src/components/landing/Hero.tsx`, the block tagged `── SWAP:` (drop in `<img>`/`<video>`).
- Gallery cards — `client/src/components/landing/Gallery.tsx`, each card’s `SWAP:` comment (replace the gradient `<div>` with an `<img className="… group-hover:scale-110" />`).
Keep hero media ~16:9/21:9 and gallery media ~4:3.

> Fonts are bundled via **@fontsource** (offline). The 3D animations and smooth scroll only play in a real browser — open http://127.0.0.1:5173 after `npm run dev`.

---

*Built for coursework. Keep it on localhost. When you're done, `npm run reset` and close the tab.*
