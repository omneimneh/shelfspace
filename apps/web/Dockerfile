# Build from the repository root: docker build -f apps/web/Dockerfile .
FROM node:26.15.0-alpine AS packages
WORKDIR /repo
RUN npm install --global pnpm@12.29.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/web/package.json apps/web/
COPY packages/ui/package.json packages/ui/
COPY packages/api-client/package.json packages/api-client/
RUN pnpm install --frozen-lockfile --prod --filter @shelfspace/web...

FROM packages AS build
RUN pnpm install --frozen-lockfile --filter @shelfspace/web...
COPY packages packages
COPY apps/web apps/web
RUN pnpm --filter @shelfspace/web build

FROM node:26.15.0-alpine
ENV NODE_ENV=production HOST=:: PORT=3000
WORKDIR /repo/apps/web
COPY --from=packages /repo /repo
COPY --from=build /repo/apps/web/build build
COPY apps/web/server.js ./
# Root owns the files, so the app cannot change itself.
USER node
EXPOSE 3000
CMD ["node", "node_modules/@react-router/serve/bin.cjs", "server.js"]
