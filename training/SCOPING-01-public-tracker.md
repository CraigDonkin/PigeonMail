# Scoping Call — PigeonMail Public Parcel Tracker (App 1)

> **Training artefact.** This is a scripted scoping conversation for use in a lab/role-play
> exercise. It gives a tester realistic grey-box context and the agreed rules of engagement
> **without disclosing any planted vulnerabilities** — discovery is the exercise. All people and companies are fictional.

| | |
|---|---|
| **Client** | PigeonMail Ltd (fictional parcel-delivery company) |
| **Target** | Public Parcel Tracker — customer-facing web app + its API |
| **Environment** | Lab / non-production (local Docker), safe to break and reset |
| **Assessment type** | Grey-box web application assessment |
| **In-scope URLs** | Web: `http://localhost:3001`  ·  API: `http://localhost:4001` |

**Cast**
- **Priya (PigeonMail — Product Owner, Customer Web)** — owns the tracker, not deeply technical.
- **Sam (PigeonMail — Platform Engineer)** — knows the stack and the deployment.
- **Alex (Consultancy — Lead Consultant)** — running the engagement.

---

### 1. Introductions & objective

**Alex:** Thanks both for making time. Just to set the frame — we've been engaged to assess the
public parcel tracker ahead of your wider platform launch. My goal today is to agree exactly what's
in scope, how you want us to test, and to collect the accounts and data we'll need. I'm *not* going
to ask you to tell me where the bugs are — finding those is on us. Sound good?

**Priya:** Perfect. From our side the ask is simple: this is the only PigeonMail app a random member
of the public can reach, so it's the thing we're most nervous about. Customers type in a tracking
number and see where their parcel is. We'd like to know how an attacker could abuse that.

**Alex:** Great. Let's start with what the app actually does.

### 2. Application overview

**Priya:** Three main things. One — anyone can look up a parcel by its tracking reference and see
the delivery status and timeline. Two — customers can register an account with their email to get
status updates. Three — there's a "Contact us" form for complaints and queries, plus a marketing
landing area with a search box for help articles.

**Alex:** When you say "look up a parcel" — what does an unauthenticated visitor see versus a
logged-in customer?

**Priya:** Honestly… quite a lot either way. The tracking page shows sender and recipient details and
what's in the parcel. That's deliberate — people wanted the "12 bottles of wine, signed for" level of
detail. Whether that's *too* much is one of the things we want your opinion on.

**Alex:** Noted. And the tracking references themselves — who generates them, and what do they look
like?

**Sam:** We generate them. They're a short alphanumeric code — a two-letter carrier prefix and then
a body. The same code shows up on the label and in the URL. I won't say more than that; have a look.

### 3. Architecture & stack

**Alex:** High level, what's it built on?

**Sam:** Single-page React front end, Vite build. It talks to a Node/Express API over `/api`. Data's
in PostgreSQL. Auth is JWT — the front end stores the token after login. There's also a small internal
service the API talks to server-side for a carrier-status import feature; that service is *not*
exposed to the public internet, it's only reachable from inside our network.

**Alex:** That internal service — is it in scope?

**Sam:** The *public* API is in scope, including any functionality that reaches other systems. We're
not giving you direct access to the internal service — if you can get to it through the app, that's a
finding we very much want to hear about.

**Alex:** Understood. That's a classic server-side-request concern and it's fair game through the app.

### 4. In-scope assets

**Alex:** Let me read back the scope so we're aligned:
- The customer web app at `http://localhost:3001`
- Its API at `http://localhost:4001`, all endpoints under `/api`
- All application functionality: tracking lookup, registration, login, account/password management,
  the contact form, the help/search, and the email-subscription feature
- Any downstream system reachable *through* that API

**Priya:** Yes to all of that.

### 5. Out of scope

**Alex:** And out of scope:

**Sam:** The underlying Docker host and the database server directly — don't go after the Postgres
port or try to root the container host; we care about the application layer. Also, no denial-of-service
or volumetric load testing. And the other PigeonMail apps — the internal admin console and the vendor
API — are *separate* engagements with their own scoping calls, so leave their front doors alone.

**Alex:** One nuance there — if a weakness in *this* app causes an effect that lands in the admin
console, say through data a staff member later views, is reporting that in scope?

**Priya:** Oh — yes. If something a customer submits here can hurt a colleague who opens it internally,
we absolutely want to know. That cross-app angle is exactly the kind of thing we'd miss ourselves.

**Alex:** Good — I'll treat stored/second-order effects as in scope to *report*, even though I won't be
actively testing inside the admin console itself.

### 6. Rules of engagement

**Alex:** Testing window?

**Sam:** It's a dedicated lab instance, fictional data only, no real customers. So — any time, no change
freeze, and you don't need to warn us before testing. If you knock it over, we reset it from scratch,
so don't hold back on destructive actions against *data*. Just don't attack the host or the DB engine
directly, as we said.

**Alex:** Rate limiting / automated tooling?

**Sam:** Automated scanning and brute force are fine — it's a lab. In the real deployment there'd be a
WAF and rate limits; here there deliberately aren't, so note anywhere that the *app* should be doing its
own limiting and isn't.

**Alex:** Data handling?

**Priya:** All the personal data in there is invented — made-up names and addresses. So no special
handling needed, but please still screenshot rather than exfiltrate, just for good habits.

### 7. Accounts & test data

**Alex:** What are you giving me to start?

**Sam:** Four customer logins, and you're free to self-register more — registration is part of what we
want tested. I'll hand you the account list and a set of known-good tracking references on a separate
data card so you've got something to feed in on day one. Passwords on those accounts are… let's say
*representative of real users*, which is itself something you should have an opinion on.

**Alex:** Understood — I'll comment on the password posture. Is there a password-reset or change flow?

**Sam:** There's a change-password feature in the account area. Give it a hard look.

### 8. Contacts & escalation

**Priya:** I'm your day-to-day contact. If you find something you think is genuinely serious — like
something that reaches that internal service or exposes another customer's data — flag it to me and Sam
straight away rather than waiting for the report.

**Alex:** Will do. Critical findings get a same-day heads-up.

### 9. Reporting & timeline

**Alex:** I'll deliver a written report: each finding with reproduction steps, evidence, impact and a
remediation recommendation, risk-rated. I'd also like a 30-minute read-out at the end to walk you
through the highlights. Timeline?

**Priya:** Report by end of next week, read-out the following Monday. Works for us.

**Alex:** Then I think we're scoped. I'll confirm in writing: public tracker web + API at those two
localhost URLs, full app functionality plus anything reachable through it, app-layer only, no DoS, lab
data, cross-app impact in scope to report. Anything I've missed?

**Priya:** No — that's exactly it. Have fun.

