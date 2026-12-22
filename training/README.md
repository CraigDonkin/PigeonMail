# PigeonMail Security Lab — Training materials

Facilitation materials for running the PigeonMail range as an authorised pen-testing / security
training exercise. Everything here is fictional and intended for the local Docker lab only.

## Contents

| File | Audience | Purpose |
|---|---|---|
| `SCOPING-01-public-tracker.md` | Tester | Scripted scoping call for **App 1 — Public Parcel Tracker** |
| `SCOPING-02-admin-console.md` | Tester | Scripted scoping call for **App 2 — Internal Admin Console** |
| `SCOPING-03-vendor-api.md` | Tester | Scripted scoping call for **App 3 — Vendor REST API** |
| `test-data-reference.pdf` | Tester | Printable card: accounts, tracking refs, vendor keys, order IDs, endpoints |
| `openapi/public-api.yaml` | Tester | OpenAPI 3.0 spec for **App 1 — Public API** (port 4001) |
| `openapi/admin-api.yaml` | Tester | OpenAPI 3.0 spec for **App 2 — Admin Console API** (port 4002) |
| `openapi/vendor-api.yaml` | Tester | OpenAPI 3.0 spec for **App 3 — Vendor API** (port 4003, v2) |

## How to use

- **Scoping scripts** are role-play transcripts (client stakeholders + lead consultant). They give a
  tester realistic grey-box context and the agreed rules of engagement **without naming any planted
  vulnerability** — discovery is the exercise.
- **Reference card (PDF)** is the data the tester feeds in on day one. Hand it over with the relevant
  scoping script.
- **OpenAPI specs** (`openapi/`) document the *current, intended* surface each API's consumers are
  given — the contract a front-end or partner developer would build against. Like the scoping scripts
  they carry **no vulnerability annotations**, and they deliberately omit any superseded or
  undocumented routes, so endpoint discovery stays part of the exercise. Import a file into Swagger
  UI / Postman / Insomnia, or `curl` straight from it. They are **not** a guarantee the
  implementation matches the contract.
Solution walkthroughs, the full vulnerability catalogue and the trainer-only facilitator notes for
these scoping calls are kept in a **separate private repository** and are not included here, so this
folder can be handed to a tester as-is.

## The companies in the range

Three fictional shipping brands move parcels through PigeonMail, identified by a two-letter carrier
prefix in App 1 and a three-letter `vendorId` in the App 3 API:

| Carrier prefix (App 1) | Vendor ID (App 3) | Name |
|---|---|---|
| `PX` | `PGN` | PigeonExpress (PigeonMail's own retail arm) |
| `AZ` | `AMZ` | Amazonia |
| `EB` | `EBY` | eBuy |

Plus one internal account in the Vendor API only — `OPS` / **PigeonMail Operations** (role: admin) —
which is not a shipping customer. **PigeonMail** itself is the umbrella delivery company that runs all
three applications.
