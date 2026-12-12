# Build from the repository root: docker build -f apps/api/Dockerfile .
FROM node:26.15.0-alpine AS packages
WORKDIR /repo
RUN npm install --global pnpm@12.29.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/prisma.config.ts apps/api/
COPY apps/api/prisma/schema.prisma apps/api/prisma/
COPY apps/api/src/database/supabase.ts apps/api/src/database/
# Also writes the Prisma client.
RUN pnpm install --frozen-lockfile --prod --filter @shelfspace/api

FROM node:26.15.0-alpine
ENV NODE_ENV=production HOST=::
WORKDIR /repo/apps/api
COPY --from=packages /repo /repo
COPY apps/api ./
# Root owns the files, so the app cannot change itself.
USER node
EXPOSE 4000
# Node runs TypeScript as it is, so there is no build step.
CMD ["node", "src/main.ts"]
