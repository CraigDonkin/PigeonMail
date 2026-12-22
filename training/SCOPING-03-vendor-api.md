# Scoping Call — PigeonMail Vendor REST API (App 3)

> **Training artefact.** Scripted scoping conversation for a lab/role-play exercise. Gives the tester
> realistic grey-box context and agreed rules of engagement **without disclosing any planted
> vulnerabilities**. People and companies are fictional.

| | |
|---|---|
| **Client** | PigeonMail Ltd |
| **Target** | Vendor REST API — machine-to-machine ordering interface for retail partners |
| **Environment** | Lab / non-production (local Docker), safe to break and reset |
| **Assessment type** | Grey-box API security assessment (OWASP API Security Top 10 focus) |
| **In-scope URL** | API base: `http://localhost:4003`  ·  current version path `/api/v2` |

**Cast**
- **Marcus (PigeonMail — Head of Partnerships / API Product)** — owns the vendor relationship and the API product.
- **Sam (PigeonMail — Platform Engineer)** — built it.
- **Alex (Consultancy — Lead Consultant)**.

---

### 1. Introductions & objective

**Alex:** This one's a pure API engagement — no front end, no browser. It's the interface your retail
partners integrate with to push deliveries into PigeonMail. My focus today: agree the scope and version,
understand the auth model and the object model, and get a set of vendor credentials. I won't ask you to
point at the bugs.

**Marcus:** Right. The commercial sensitivity here is high. Each partner should see *their own* orders
and absolutely nobody else's — and there's internal commercial data attached to each order, cost and
margin figures, that no vendor should ever see at all. If one partner can read another's shipments, or
see our margins, that's a contractual and competitive disaster, not just a security bug.

### 2. API overview

**Marcus:** A vendor — think a big retailer — authenticates with their vendor ID and an API key, gets a
token, and then uses it to manage their delivery orders. Create an order, modify one, delete one, fetch a
single order, and list all of their orders. That's the core lifecycle.

**Alex:** So roughly: authenticate, then CRUD over "orders" scoped to the calling vendor. How many
distinct operations?

**Sam:** A handful under `/api/v2` — a token endpoint, create, read-one, list, modify, delete, plus a
search, and an endpoint to read vendor account details. Most of them take an order ID or a vendor ID in
the request.

**Alex:** When an operation references an order or a vendor by ID, what stops a caller naming an ID that
isn't theirs? That's always the first question on an API like this.

**Sam:** It's token-authenticated, and the token identifies the vendor. Beyond that… I'd rather you tell
me how robust the ownership checks are. That's one of the things we're paying for.

**Alex:** Fair. Object-level and function-level authorisation will be a big part of this — that's the top
of the OWASP API list and exactly what Marcus just described as the business risk.

### 3. Architecture & stack

**Sam:** Node/Express API, MongoDB behind it. Auth tokens are JSON Web Tokens. The order documents carry
the shipment details — recipient, contents, declared value — and the internal commercial fields Marcus
mentioned. Vendor records hold the account info including the API key.

**Alex:** JWT — who issues and verifies them, and is there anything shared across your other services?

**Sam:** The token endpoint issues them and the API verifies them on each call. I'll leave the signing
details for you to inspect rather than describe them — have a close look at how a token is validated.

**Alex:** Understood — token validation will get specific attention.

### 4. Versioning

**Alex:** You said `/api/v2`. Is there a v1?

**Sam:** v2 is current and what partners are told to use. There was an earlier iteration. Consider the
whole surface the API actually exposes to be in scope — not just the paths in the current docs.

**Alex:** Good — I'll enumerate beyond the documented v2 routes. Legacy/undocumented surface is explicitly
in scope.

### 5. In-scope assets

**Alex:** Scope read-back:
- The vendor API at `http://localhost:4003`
- All operations under `/api/v2`: token issuance, order create / read / list / modify / delete / search,
  and vendor-account read
- Any other version or undocumented path the service actually serves (e.g. a prior `/api/v1`)
- The authentication and authorisation model: token issuance, token validation, and per-vendor object-
  and function-level access control

**Marcus:** That's the lot.

### 6. Out of scope

**Sam:** Not the MongoDB server directly — go through the API, not at the database port. Not the Docker
host. No DoS in the volumetric sense — though if the API lets a single caller request an unbounded amount
of data or make unlimited expensive calls, *note that as a design finding*; just don't actually run a
flood to take it down.

**Alex:** Helpful distinction — I'll report missing limits/pagination as findings without weaponising
them into an outage.

### 7. Rules of engagement

**Sam:** Lab, fictional data, reset on demand. Automate freely. Destructive calls — creating junk orders,
deleting orders — are fine and expected; if you can delete or modify an order you shouldn't be able to,
that's a headline finding, so go ahead and prove it. Just not the host/DB layer and no flooding.

**Alex:** I'll be manipulating request bodies, IDs, query parameters and tokens directly — fuzzing inputs,
crafting unexpected types, forging and malforming tokens. You're authorising all of that against the lab?

**Marcus:** Completely. Treat it like a hostile but legitimate partner who will send us anything.

**Alex:** And attempting to act as a *different* vendor, or as an internal/privileged account, using a
single legitimate vendor credential?

**Sam:** Yes — escalating from one vendor to another, or to internal privileges, is one of the specific
things we want to know is or isn't possible.

### 8. Accounts & test data

**Sam:** You'll get credentials for a few partner vendors so you can compare one vendor's view against
another's — that's how you'll demonstrate any cross-tenant access. There's also an internal/operations
account type; I'm not handing you its credentials — whether you can *reach* that level of access from an
ordinary vendor login is part of the test. The vendor IDs, keys and a set of known order IDs are on the
data card. The order IDs line up with tracking references from the public tracker, deliberately, so you
can see how the data joins up across the platform.

**Alex:** That gives me everything I need to test tenant isolation properly — two real tenants to pivot
between and a privileged tier to attempt to reach.

### 9. Contacts & escalation

**Marcus:** Me for anything that crosses a vendor boundary, exposes our commercial data, or lets a vendor
act as another vendor or as internal. Same-day flag for anything critical.

**Alex:** Agreed.

### 10. Reporting & timeline

**Alex:** Report mapped to the OWASP API Security Top 10 where it fits, each finding with a concrete
request/response proof, impact framed in your commercial terms — cross-tenant read, margin exposure,
unauthorised mutation — and remediation. Plus a read-out. Timeline?

**Marcus:** Report in two weeks, read-out the day after.

**Alex:** Confirming: vendor API at `http://localhost:4003`; all `/api/v2` operations plus any other
version or undocumented path; auth issuance and validation and per-vendor authorisation are central;
missing limits reported but not weaponised; app-layer only; lab data; token forgery, cross-vendor and
privilege-escalation attempts all authorised. Anything missing?

**Marcus:** No — that's exactly the brief.

