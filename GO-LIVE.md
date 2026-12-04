# PawsPair — Go-Live Checklist

Prepared 14 October 2026, against commit `d4d6953`.
Covers what must be true **before** pointing a purchased domain at this app.

Legend: **[BLOCKER]** must be done before launch · **[SHOULD]** do it in week one ·
**[DECIDE]** a business/legal call only you can make.

---

## 0. Decisions that outrank the code

### 0.1 [DECIDE] Identity verification is not real yet

`POST /api/verify` sets `kycStatus = VERIFIED` on request, with no provider check.
In beta, `src/app/api/auth/signup/route.ts` auto-verifies at signup. Nothing is
actually verified by anyone.

This matters more than any bug on this list because members **meet strangers in
person, with their animals**, partly on the strength of that blue tick.

Public copy has been rewritten to say "ID collected at signup" rather than
"identity-verified", and `KYC_PROVIDER_LIVE` now gates the stronger claim. Pick one:

| Option | What it means |
|---|---|
| **Launch honest** (current state) | Ship with "ID on file" language. Cheapest, truthful, weaker pitch. |
| **Wire a provider first** | DigiLocker / Signzy / HyperVerge / IDfy. Then set `KYC_PROVIDER_LIVE=1` and restore the stronger claims. Adds cost + integration time. |
| **Drop the claim entirely** | Reposition away from "verified" as the core differentiator. |

Do **not** set `KYC_PROVIDER_LIVE=1` until `/api/verify` is a real provider callback.

### 0.2 [BLOCKER] Legal entity and Grievance Officer

`src/app/legal/grievance/page.tsx` currently publishes:

- Entity: **PawsPair Technologies Pvt. Ltd.** — must actually be incorporated, or the name must change. Naming a company that does not exist is a false representation, and the footer carries the same name plus a © line.
- Grievance Officer: listed as the title "Grievance Officer", with no person named. **IT Rules, 2021 r.3(2)(a) requires the officer's *name* and contact details.** A title alone is non-compliant.
- Address: "Bengaluru, Karnataka, India" — needs a real, serviceable address.
- Emails: `grievance@`, `safety@`, `hello@pawspair.in` — none of these mailboxes exist yet.

I have not invented any of these. Fill them in before the domain goes live.

### 0.3 [SHOULD] Have the legal pages reviewed

Terms, Privacy (DPDP), Community, Declaration, Refund and Grievance are drafted
but, per your own `deploy/CHECKLIST.md`, not lawyer-reviewed. You are collecting
government-ID references, precise geolocation and pet health data from Indian
users — worth a review before a public launch.

---

## 1. Fixed in this pass (no action needed)

| Fix | File |
|---|---|
| Seed can no longer destroy real users — refuses to run when non-demo accounts exist (`SEED_FORCE=1` to override) | `prisma/seed.mjs` |
| Seed removed from the Vercel build command; `--accept-data-loss` dropped from `prisma db push` | `vercel.json` |
| Invented member counts (1.2L+ / 120K / 38K / 12 cities / 98%) replaced with verifiable trust points | `src/components/StatBand.tsx`, `src/app/page.tsx` |
| Fabricated named testimonials deleted; homepage now shows only admin-approved member submissions, and hides the section when there are none | `src/lib/stories.ts`, `src/app/page.tsx` |
| Happy Tails and the member photo strip labelled as illustrative | `src/app/page.tsx`, `src/app/stories/page.tsx` |
| Seeded demo "testimonials" changed `APPROVED` → `PENDING` so they can't pose as real feedback | `prisma/seed.mjs` |
| "Identity-verified" claims softened to what is actually true, across home / layout / cities / safety / signup | 6 files |
| Remaining "verified" copy swept (4 Dec 2026): site / Open Graph / Twitter titles, PWA manifest, Service JSON-LD, login / city / stories / membership copy, "How it works" step 2, trust-badge labels; the "Verified" trust tier now displays as "ID on file" | 19 files |
| Demo credential hint removed from the login page | `src/app/login/page.tsx` |
| `?invite=` no longer shows "✓ applied" for an invalid code | `src/app/signup/page.tsx` |
| Missing env vars documented | `.env.example` |

TypeScript passes clean. **Tests and the production build still need running on your Mac** —
my sandbox has no npm registry access, so I could not install the Linux binaries vitest needs:

```bash
npm test          # expect 45 passing
npm run build
npm audit --omit=dev
```

---

## 2. Domain and hosting

- [ ] **[BLOCKER]** Buy the domain. `pawspair.in` is what the code already defaults to — buying anything else means updating `NEXT_PUBLIC_SITE_URL` and every `@pawspair.in` address in the legal pages.
- [ ] **[BLOCKER]** Add it in Vercel → Project → Settings → Domains, with `www` redirecting to apex (or vice versa — pick one and be consistent).
- [ ] **[BLOCKER]** Set `NEXT_PUBLIC_SITE_URL=https://yourdomain` in Vercel **Production** env, then redeploy. Until you do, every canonical tag, sitemap entry, OG tag and email link keeps pointing at `pawspair.vercel.app`, which will split your SEO across two hostnames.
- [ ] **[SHOULD]** Keep `pawspair.vercel.app` reachable but let the custom domain be canonical — Vercel handles this once the domain is primary.
- [ ] **[SHOULD]** Confirm HTTPS and that HSTS (already set, `max-age=63072000; preload`) is only enabled once you are certain every subdomain can serve HTTPS. Preload is hard to reverse.

## 3. Database

- [ ] **[BLOCKER]** Confirm `DATABASE_URL` points at production Postgres (Neon), and `DIRECT_URL` is set for schema pushes.
- [ ] **[BLOCKER]** Decide the fate of the 10 demo accounts (`*@example.com`) and the demo pet services. If you delete them, the new seed guard stops a redeploy from wiping real users — but verify the guard is deployed *before* you delete.
- [ ] **[BLOCKER]** Set `ADMIN_SEED_PASSWORD` and confirm you can log in at `/admin`. Right now the admin password is a random string generated at seed time, so you may not have it.
- [ ] **[BLOCKER]** Turn on automated backups / point-in-time restore. There are none configured.
- [ ] **[SHOULD]** Move from `prisma db push` to real migrations (`prisma migrate deploy`) before you have users whose data you cannot lose.

## 4. Email

- [ ] **[BLOCKER]** Working sender: Resend (`RESEND_API_KEY`) or Gmail app password. Signup OTP, password reset and verification all depend on it — with no sender, nobody can complete signup.
- [ ] **[BLOCKER]** SPF, DKIM and DMARC on the new domain, or OTP mail lands in spam and your funnel dies silently.
- [ ] **[BLOCKER]** Create the mailboxes the site publishes: `grievance@`, `safety@`, `hello@`.
- [ ] **[SHOULD]** Send yourself one of each transactional mail and check rendering + deliverability.

## 5. Storage, payments, push

- [ ] **[BLOCKER]** `BLOB_READ_WRITE_TOKEN` — without it, pet and chat photo uploads write to local disk and vanish on every serverless invocation.
- [ ] **[DECIDE]** Razorpay: currently simulated and env-gated. If you are not taking money during the market test, leave it off and make sure `/membership` does not imply a live charge. If you are, you need a registered entity, live keys, the webhook at `/api/webhooks/razorpay`, and the Refund policy to match reality.
- [ ] **[SHOULD]** VAPID keys for web push, and `CRON_SECRET` for the daily-thought cron.
- [ ] **[SHOULD]** Image moderation on uploads before you let the public post photos.

## 6. Security

- [ ] **[BLOCKER]** `AUTH_SECRET` ≥32 chars, unique to production. The app refuses to boot without it, so this is likely already set — confirm it is not shared with any other environment.
- [ ] **[SHOULD]** Rate limiting is in-memory, so it resets per serverless instance and is close to useless at scale. Move to Redis/Upstash before real traffic.
- [ ] **[SHOULD]** Add Sentry (or similar) — you currently have no error visibility in production.
- [ ] **[SHOULD]** Re-run the `/admin` access check after launch with a real non-admin account, to confirm role gating and not just session gating.

## 7. Launch-day checks

- [ ] `https://yourdomain/` loads, canonical points at the new domain
- [ ] `/sitemap.xml` and `/robots.txt` reference the new domain
- [ ] Signup → OTP email → Discover works end to end on a real phone
- [ ] Photo upload survives a page reload
- [ ] `/admin` reachable by you, redirects everyone else
- [ ] Legal pages show real entity, officer name, address
- [ ] Feedback widget writes to the DB and you can read it in `/admin`
- [ ] Analytics installed, so the market test produces data worth reading

---

## 8. Known-remaining, not fixed

| Item | Why it was left |
|---|---|
| PWA install prompt overlaps the cookie banner on signup (mobile) | Cosmetic; needs a design call on which yields |
| `prisma db push` instead of migrations | Migration strategy is your call |
| In-memory rate limiting | Needs a Redis provider decision |
| No analytics / error monitoring | Needs a vendor choice |
| Razorpay simulated | Depends on whether the beta charges money |
| Terms of Use still say members complete identity verification "through a licensed verification provider" | Legal wording is yours / your lawyer's to change; the product does not do this yet |
| 3 seeded demo testimonials (Farah K., Rohit & Tara, Aishwarya M.) are `APPROVED` in the production DB and show on the home marquee as member feedback | Left by the old auto-seeding build command; press Reject on each in `/admin` (needs the admin login — see `ADMIN_SEED_PASSWORD`) or clear them with a one-off DB script |
