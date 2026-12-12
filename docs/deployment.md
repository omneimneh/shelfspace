# Deploy

The site and the API run on Railway, and Railway builds both from `main`. Data lives in Supabase and Backblaze B2.

## Regions
None of the three services has a region in the Middle East. These are the closest ones, and they are near each other.

| Service | Region |
| --- | --- |
| Railway | EU West (Amsterdam), for both services |
| Supabase | Central EU (Frankfurt), `eu-central-1` |
| Backblaze B2 | EU Central (Amsterdam) |

Supabase cannot move a project. Pick the region when you create it.

## Database address
Copy the **session pooler** address from Supabase, on port 5432. Set it as `DATABASE_URL`, with your password in it.
- The transaction pooler on port 6543 is for serverless apps. It cannot run migrations, so the API refuses it.
- The direct address needs IPv6. The session pooler works everywhere.
- The app always checks the certificate of Supabase, so the address needs no extra settings.
- Encode special characters in the password, such as `%40` for `@`.

## Railway services
Create two services from this repository, named `api` and `web`. Leave the root directory empty.

| Setting | api | web |
| --- | --- | --- |
| Public address | None | `shelfspace.omneimneh.com`, port 3000 |
| Pre-deploy command | `npm run db:deploy` | None |
| Health check path | `/health` | `/` |

Add `&& npm run db:seed` to the pre-deploy command for the first release only. Later, it would bring back movies that an admin deleted.

Set the variables first, and deploy the staged changes. A build log that mentions Railpack means that Railway did not find the Dockerfile.

### Variables for api
```
RAILWAY_DOCKERFILE_PATH=/apps/api/Dockerfile
PORT=4000
DATABASE_URL=
AUTH_SECRET=
SITE_URL=https://shelfspace.omneimneh.com
IMAGE_BUCKET_URL=
IMAGE_BUCKET_KEY_ID=
IMAGE_BUCKET_KEY=
EMAIL_DELIVERY=resend
RESEND_API_KEY=
EMAIL_FROM=
```
Use a new `AUTH_SECRET`, not the one from your computer. Mark the keys, the secret, and the database address as sealed.

### Variables for web
```
RAILWAY_DOCKERFILE_PATH=/apps/web/Dockerfile
PORT=3000
API_URL=http://${{api.RAILWAY_PRIVATE_DOMAIN}}:${{api.PORT}}/graphql
SITE_URL=https://shelfspace.omneimneh.com
VISITOR_ADDRESS_HEADER=x-real-ip
```

## Domain
Railway shows a CNAME and a TXT record. Add both in Cloudflare, and set the CNAME to "DNS only".
With the Cloudflare proxy on, `x-real-ip` would hold the address of Cloudflare, and all visitors would share one sign-in limit.

## Image bucket
New uploads go to `pending/`, and saving a movie copies them to `saved/`. The bucket needs these lifecycle rules:

| Folder | Hide after upload | Delete after hiding |
| --- | --- | --- |
| `pending/` | 1 day | 1 day |
| `saved/` | Never | 1 day |

## First admin
Sign up on the site, and confirm your email. Then run this in the SQL editor of Supabase, with your address:
```sql
update "User" set "roleId" = '00000000-0000-7000-8000-000000000003'
where email = 'you@example.com' and "emailVerified";
```
