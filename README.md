# PigeonMail — Vulnerable Training Range

PigeonMail is a fictional parcel-delivery company. This repository is a **deliberately
vulnerable** set of web applications built for **authorized security training and
practice** (OWASP Web Top 10 + OWASP API Top 10), in the same spirit as OWASP Juice Shop /
DVWA / WebGoat.

> ⚠️ **DO NOT deploy this on the public internet or any shared/production network.**
> Every app here is insecure on purpose. Run it only on an isolated machine / lab
> network. All seed data is fictional — no real PII.

## The applications

| # | App | Stack | Port | Role |
|---|-----|-------|------|------|
| 1 | **public-web** + **public-api** | React (Vite) + Node/TS + PostgreSQL | 3001 / 4001 | Public-facing parcel tracker, marketing, register, contact |
| 2 | **admin-web** + **admin-api** | React + Node/TS + PostgreSQL | 3002 / 4002 | Internal console (admin / read-write / read-only) |
| 3 | **vendor-api** | Node/TS + MongoDB | 4003 | REST API for vendors to submit deliveries |
| — | **internal-mock** | Node | *(internal only)* | Internal-only service, not published to the host |

The three apps share back-end state (a common database and shared references), so the range
can be assessed as one connected system rather than as isolated apps.

## Requirements

- Docker + Docker Compose (Docker Desktop on Windows/macOS, or Docker Engine on Linux).
- Nothing else — every service, database and seed runs inside containers.

## Running the range

```bash
git clone https://github.com/CraigDonkin/PigeonMail.git
cd PigeonMail
docker compose up --build        # build and start everything
```

Tear down and get a pristine, freshly-seeded range at any time:

```bash
docker compose down -v           # stop and wipe all data
docker compose up --build        # clean range again
```

| Service | URL / host | Notes |
|---|---|---|
| Public site | http://localhost:3001 | Customer parcel tracker |
| Public API | http://localhost:4001 | Health: `/api/health` |
| Admin console | http://localhost:3002 | Internal staff console |
| Admin API | http://localhost:4002 | Health: `/api/health` |
| Vendor API | http://localhost:4003 | Health: `/api/health` |
| PostgreSQL | localhost:5433 | user `pigeon` / pass `pigeon`, db `pigeonmail` |
| MongoDB | localhost:27018 | db `pigeonmail` |

`internal-mock` is **not** published to the host; it is reachable only from inside the
container network. Because the databases re-seed from `seed/` and `seed-mongo/` on a fresh
volume, `down -v && up` always gives you a clean target for repeatable testing.

## Test accounts

Grey-box credentials provided to the tester (also on `training/test-data-reference.pdf`).

**App 1 — Public tracker (customer accounts)**

| Username | Password |
|---|---|
| alice | sunshine |
| bob | hunter2 |
| carol | Password1 |
| dave | qwerty123 |

**App 2 — Admin console (one login per role)**

| Username | Password | Role |
|---|---|---|
| admin | admin123 | admin |
| editor | editor123 | editor (read-write) |
| viewer | viewer123 | viewer (read-only) |

**App 3 — Vendor API** — authenticate at `POST /api/v2/auth/token` with `{ vendorId, apiKey }`:

| Vendor ID | API key |
|---|---|
| AMZ | amz_live_a1b2c3d4e5 |
| EBY | eby_live_f6g7h8i9j0 |
| PGN | pgn_live_k1l2m3n4o5 |

Known tracking references and order IDs are on `training/test-data-reference.pdf`.

## For the engagement

- `training/SCOPING-0x-*.md` — scoping-call scripts (one per app).
- `training/test-data-reference.pdf` — printable card of accounts, tracking refs, vendor keys and endpoints.
- `training/openapi/*.yaml` — OpenAPI specs for the three APIs (the public one is also served live at `http://localhost:4001/docs`).

Solution walkthroughs, the full vulnerability catalogue and trainer-only facilitator notes
are maintained in a **separate private repository** and are intentionally **not** part of
this repo — so it can be handed to a tester as-is.

## License

PigeonMail is released under the **GNU General Public License v3.0** — see [`LICENSE`](LICENSE) for the
full text. It is distributed for authorized security training and education only, **with no warranty**;
see the warning at the top of this README.
