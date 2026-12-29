# Builds the static site, then serves it with nginx. See README, "Docker".

# The build stage always runs on the building machine's own processor: its output
# is static files, the same for every processor. So building an ARM image on an
# x86 PC needs no emulation, as long as the final stage has no RUN instructions.
FROM --platform=$BUILDPLATFORM node:22-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# Dependencies first, so editing the source does not reinstall them.
# The lockfile was made with --legacy-peer-deps, so npm ci needs it too.
COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps

# Also copies the text recognition files (the prebuild script) and downloads
# the fonts, so this step needs network access.
COPY . .
RUN npm run build

FROM nginx:1-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/out /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -q --spider http://127.0.0.1/ || exit 1
