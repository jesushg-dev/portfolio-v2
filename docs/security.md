# Security model

This is a defense-in-depth checklist for operators, not a guarantee. No review can claim a production app is “100% secure.” Re-check after dependency bumps and new public endpoints.

Related: [`auth-security.md`](./auth-security.md), [`tenant-credentials.md`](./tenant-credentials.md), [`analytics.md`](./analytics.md), [`cv-pdf.md`](./cv-pdf.md).

## Trust boundaries

| Boundary               | Rule                                                                                      |
| ---------------------- | ----------------------------------------------------------------------------------------- |
| Tenant                 | Derived from **Host** (`parseTenantSlug`). Apex is the primary `Profile` only.            |
| Admin / tRPC mutations | `protectedProcedure` + `ctx.user.id` (never another user’s id from the client).           |
| Public CV              | `isPublicCvVisible`: primary owner always; other tenants only if `isPublished`.           |
| CV references          | Their contact is only returned to the owner (`hideReferenceContacts`).                    |
| Tenant secrets         | AES-256-GCM at rest. Prefer `INTEGRATION_ENCRYPTION_KEY`; else `BETTER_AUTH_SECRET`.      |
| System vs product APIs | Platform `.env` Resend is auth-only. Portfolio mail/AI/storage/Spotify/Calendar are BYOK. |

No request header selects a tenant: the middleware, collect and tRPC read only the host.

## Auth

- Better Auth 1.7, passkeys (`userVerification: required`), TOTP + email OTP + backup codes.
- Production: Have I Been Pwned on sign-up/reset; database-backed rate limits on login and 2FA.
- Password-reset tokens and 2FA OTPs are logged **only when `NODE_ENV !== production`**.
- Admin layout redirects unauthenticated users to login.

## HTTP hardening (`next.config.ts`)

Set on all routes:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: SAMEORIGIN` + CSP `frame-ancestors 'self'`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` (camera/mic/geo/payment/usb off; passkey get/create `self`)
- Production: `upgrade-insecure-requests`, HSTS 2 years includeSubDomains preload

CSP does **not** yet lock `script-src` / `style-src` (Next inline runtime + embeds need nonces). XSS in a trusted origin is therefore still high impact.

## Rate limits (app)

| Path                              | Limit                                               |
| --------------------------------- | --------------------------------------------------- |
| Better Auth sign-in / reset / 2FA | See `src/lib/auth.ts` `rateLimit.customRules`       |
| `POST /api/analytics/collect`     | 60 / minute / IP                                    |
| `contact.sendMessage`             | 5 / hour / IP / tenant                              |
| `cvPublic.sendPdfByEmail`         | 3 / hour / IP and 5 / day / recipient (`RateLimit`) |

## Uploads and outbound fetch

- UploadThing `projectCover`: session required, 1 image of 4 MB. Its callback (`/api/uploadthing/{userId}`) has no session and is checked by signature.
- Job import from LinkedIn: host allowlist + manual redirects (`isSafeLinkedInHref`).
- CV files are only downloaded from UploadThing hosts, without following redirects (`fetchUploadThingFile`).
- `next/image` only optimizes the hosts listed in `next.config.ts`; other tenant images load directly from their own URL.

## Residual risk (accepted or follow-up)

1. **Partial CSP** — no `script-src` nonce yet.
2. **Client `isNewVisit`** — visit counts are not cryptographic.
3. **tRPC timing logs** — procedure names and duration in server logs.
4. **MongoDB / Vercel / Cloudinary** — platform billing and cluster isolation are operator concerns (`docs/tenant-credentials.md`).
5. **Custom domains** — stored, not routed; do not point DNS at the app until that ships.

## Operator checklist

- Publish `public/.well-known/security.txt` at `https://www.jesushg.com/.well-known/security.txt` as plain text. The apex domain redirects to `www`; the file bypasses locale routing because the proxy matcher excludes paths containing dots. Review its contact and renew `Expires` before 2027-10-01; keep expiration less than one year ahead when renewing.
- Cloudflare Security Insights: configure minimum TLS 1.2 under SSL/TLS > Edge Certificates and keep TLS 1.3 enabled. TLS negotiation happens at the edge, before Next.js handles a request.
- HSTS is already emitted by the production app. Check the apex redirect and `www` responses separately; Cloudflare-managed HSTS can also cover edge-generated responses. Do not extend HSTS to all subdomains or submit a preload request without verifying HTTPS across those hosts.
- Enable MFA for the Cloudflare account under My Profile > Authentication and store recovery codes securely. App-level Better Auth MFA does not resolve a Cloudflare account MFA finding.
- AI Labyrinth is optional crawler control under Cloudflare Security > Settings > Bot traffic; enable it if unwanted AI crawling is a concern.
- Distinct `BETTER_AUTH_SECRET` (and MongoDB database name) for production vs Preview/e2e.
- Rotate `INTEGRATION_ENCRYPTION_KEY` only with a decrypt/re-encrypt plan (old ciphertexts use the previous key).
- Never commit `.env` / `.env.local` (`.gitignore` has `.env*` with `!.env.example`).
- After adding a public mutation, add an IP or user rate limit and a tenant/user `where` clause.
