# Scoping Call — PigeonMail Internal Admin Console (App 2)

> **Training artefact.** Scripted scoping conversation for a lab/role-play exercise. Gives the tester
> realistic grey-box context and agreed rules of engagement **without disclosing any planted
> vulnerabilities**. People and companies are fictional.

| | |
|---|---|
| **Client** | PigeonMail Ltd |
| **Target** | Internal Admin Console — staff back-office web app + its API |
| **Environment** | Lab / non-production (local Docker), safe to break and reset |
| **Assessment type** | Grey-box, authenticated web application assessment (role-based) |
| **In-scope URLs** | Web: `http://localhost:3002`  ·  API: `http://localhost:4002` |

**Cast**
- **Dana (PigeonMail — Head of Operations)** — owns the back-office process; the console is her team's tool.
- **Sam (PigeonMail — Platform Engineer)** — same engineer who built the public tracker; knows the stack.
- **Alex (Consultancy — Lead Consultant)**.

---

### 1. Introductions & objective

**Alex:** This engagement is the internal admin console — the staff tool, not the public site. Different
risk profile: fewer users, but they can see and do far more. My aim today is to agree scope, the role
model, the rules, and get a login for each role. As before, I won't ask you where the weaknesses are.

**Dana:** Understood. The thing that keeps me up at night is *who-can-do-what*. We have three kinds of
staff user and I need to trust that the boundaries between them actually hold. If a read-only temp can
quietly change a delivery address, that's a real-world fraud problem for us, not a theoretical one.

### 2. Application overview

**Dana:** The console is where my team manages everything behind the scenes. They view all parcels and
tracking, handle customer feedback that comes in from the public contact form, correct delivery
addresses, and — for admins — manage the staff user accounts themselves. Everyone can export contact
details to PDF or CSV for reporting.

**Alex:** Walk me through the three roles.

**Dana:** Top tier is **admin** — can do everything, including creating and managing other staff users,
and deleting feedback. Middle is **editor** — can do everyday operational work, view and change parcels
and addresses, handle feedback — but should *not* be able to create users. Bottom is **viewer** —
read-only. A viewer should be able to *look* at feedback and tracking and nothing else. No edits, no
deletes, no user management.

**Alex:** So the security model is essentially three concentric permission levels, and the whole value
of the tool depends on those levels being enforced on every action. That's the heart of what you want
tested.

**Dana:** Exactly that.

### 3. Architecture & stack

**Sam:** Same shape as the public tracker — React single-page front end, Node/Express API, PostgreSQL.
It actually shares the same database as the public app, because the feedback it displays *is* the public
contact-form data, and the parcels are the same parcels. JWT auth again, with a role claim in the token.

**Alex:** Two things flow in from the public side, then — the feedback text and the parcel data — and
your staff view them here. Is the content your staff view rendered as-is?

**Sam:** It's customer-supplied text, displayed in the console so staff can read and act on it. Make of
that what you will.

**Alex:** Noted. Anything else the console does beyond CRUD?

**Sam:** A couple of operational conveniences. There's a small "tools" area for ops — for example a
connectivity check to a host. And a reporting feature that builds a PDF, which can pull in a logo or
header image by URL. Both are in scope.

### 4. In-scope assets

**Alex:** Reading scope back:
- Admin console web app at `http://localhost:3002`
- Its API at `http://localhost:4002`, all `/api` endpoints
- All functionality at every role level: feedback view/delete, parcel/tracking view and edit, address
  changes, user management, CSV and PDF export, the ops tools area, and the PDF reporting feature
- Enforcement of the admin / editor / viewer boundaries across all of the above

**Dana:** Yes.

### 5. Out of scope

**Sam:** As with the tracker — not the Docker host, not the Postgres engine directly, no DoS. The public
tracker is its own engagement; you can *observe* that feedback originates there, but don't go testing the
public app's endpoints under this engagement.

**Alex:** Clear. If a payload that originated on the public side detonates here when a staff member views
it, do you want that reported under this engagement or the public one?

**Dana:** Report it wherever you find it — I'd rather hear it twice than not at all. The impact lands on
my team, so it's relevant here.

### 6. Rules of engagement

**Sam:** Lab instance, invented data, reset on demand. Test any time, automate freely, destructive data
actions are fine — if anything, deleting things you shouldn't be able to delete is *precisely* what Dana
wants you to try. Just don't attack the host/DB layer and no DoS.

**Alex:** Role-boundary testing by its nature means trying actions as the *wrong* role. You're explicitly
authorising me to attempt privileged actions — create users, delete, edit addresses — while logged in as
lower-privileged roles, and to manipulate requests directly?

**Dana:** Yes. That's the whole point. If a viewer can do an admin's job, I need the proof in writing.

**Alex:** And tampering with the session token / role claim?

**Sam:** Fair game. Assume an attacker who has a valid low-privilege login and will mess with everything
the client sends.

### 7. Accounts & test data

**Sam:** You get one login per role — an admin, an editor, and a viewer. They're on the data card. Start
as the viewer and work *upwards*; the interesting questions are all about what each tier can reach that it
shouldn't. The feedback already in the system includes some real-looking customer messages and some that
were submitted through the public form, so there's live-ish content to work with.

**Alex:** Perfect — that lets me compare intended vs actual capability per role directly.

### 8. Contacts & escalation

**Dana:** Me for anything business-impacting — especially anything that crosses a role boundary or lets
one user affect another, or anything that looks like it could run on our servers. Same-day flag for
critical items, please.

**Alex:** Agreed.

### 9. Reporting & timeline

**Alex:** Written report, risk-rated, repro steps and remediation per finding, plus a read-out. I'll pay
particular attention to a clear per-role capability matrix: intended vs. observed. Timeline?

**Dana:** Two weeks to report, read-out the day after. Good?

**Alex:** Good. Confirming: admin console web + API at those localhost URLs; all functionality across all
three roles; role-boundary enforcement is the central question; ops tools and PDF reporting in scope;
app-layer only; lab data; token tampering and cross-role attempts authorised. Miss anything?

**Dana:** No — that's the engagement.

