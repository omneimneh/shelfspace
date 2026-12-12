# Accounts and roles

People join with an email and a password, confirm the email, and then sign in. A role decides what each member may do.

## Code map
- `apps/api/src/features/accounts/auth.ts`: every Better Auth setting
- `apps/api/src/features/accounts/`: passwords, emails, the allowed routes, and the `viewer` query
- `apps/api/src/email/`: fills in the email templates, and prints them or sends them with Resend
- `packages/emails/`: the design of each email, built with React Email
- `apps/web/app/site/features/account/`: the forms, and the calls to the API
- `apps/web/app/site/pages/`: one file for each step, such as `sign-up.tsx`

## How it works
1. A form posts to the site. The site's server passes it to `/auth/...` on the API, with the visitor's origin and session cookie.
2. The API answers with a session cookie, and the site hands it to the browser. Page scripts cannot read it.
3. Each request asks for the `viewer`. The role comes from the database every time, so a change or a suspension works at once.
4. `paths.signIn(page)` brings the visitor back to that page. Addresses outside the site become the home page.

## Rules
- Only the routes listed in `auth-routes.ts` exist. Better Auth has many more.
- Answers never show whether an email has an account. The owner gets an email instead.
- Confirming an email does not sign anyone in, and the page asks if you just joined.
- A stranger can still join with your address, and their password works if you confirm. A new password locks them out.
- A password has 12 to 128 characters. Argon2id protects it.
- A new password ends every session. Sessions last 30 days, and email links last one hour.
- Sign-in, sign-up, and reset requests are limited for each visitor. Set `VISITOR_ADDRESS_HEADER` to a header that only your host can set. Without it, all visitors share one limit.
- Every email passes `limit-emails.ts`. One address gets 3 emails an hour and 10 a day, and the whole site sends `EMAILS_PER_DAY`.
- The counts live in the database under a keyed hash of the address. They are deleted when an email goes out after their time is over.
- A dropped email changes no answer. So page text asks people to look for a link, and never says that we sent one.
- Signing in to an unconfirmed account sends a new link.
- Keep the API private. It believes the visitor address that the site sends.
- Emails never contain the name that someone typed, because it could be an advertisement.
- New members get the Member role. A migration creates Member, Curator, and Admin. See [members-and-roles.md](members-and-roles.md).
- Without JavaScript, people can sign in but not sign out, because the menu needs it.

## Make the first admin
There is no default admin account. Sign up, confirm the email, and run `pnpm make-admin <email>`.

## See the emails
Locally, the API prints each email with its link in the `pnpm dev` output. Production refuses to start unless `EMAIL_DELIVERY=resend`.

The API cannot run React files, so it sends templates that are rendered ahead. After a design change, run `pnpm emails` and commit the new files. A test fails if they are old. Open a file from `apps/api/src/email/templates/` in a browser to see the design.

## Test
`pnpm --filter @shelfspace/api test accounts limit-emails`
`pnpm --filter @shelfspace/web test account`
