# Privacy and terms

Plain texts at `/privacy` and `/terms`. A qualified lawyer must review them before real use.

## Code map
- `apps/web/app/site/features/legal/legal-facts.ts`: the owner, contact, country, age, and date
- `apps/web/app/site/pages/privacy.tsx` and `terms.tsx`: the texts
- `apps/api/src/features/accounts/forget-visitors.ts`: deletes IP addresses after a day

## Rules
- The live site shows "Still filming" until `legalFacts` has every fact. Development shows a draft with `[TO CONFIRM]` marks.
- Every sentence must match what the app does. Change the text together with the data, the cookies, or the hosts.
- Deleting an account happens by email for now. An admin must do it in the database.

## Sources, checked on 2026-12-12
- [What a privacy notice must say](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/the-right-to-be-informed/what-privacy-information-should-we-provide/), from the UK regulator
- [Where Resend stores data](https://resend.com/security/gdpr)
- [Copyright notices](https://www.copyright.gov/512/), from the US Copyright Office
