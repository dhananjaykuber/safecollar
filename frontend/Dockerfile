# Build the Next.js app
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# next.config.ts reads GRAPHQL_URL to allow WordPress images, pages are
# prerendered from WordPress during the build, and NEXT_PUBLIC_* values are
# inlined into the bundle, so these must be set at build time.
ARG GRAPHQL_URL
ARG WORDPRESS_API_KEY
ARG NEXT_PUBLIC_SITE_URL
# public/ is empty and git doesn't keep empty folders.
RUN mkdir -p public && npm run build

# Run the standalone server; Caddy on the host handles HTTPS in front of it.
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
