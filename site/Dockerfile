# Production image of the website: build with Node, serve the static files with nginx.
#
#   docker build --build-arg SITE_URL=https://www.meine-domain.de \
#     --build-arg GIT_COMMIT="$(git rev-parse HEAD)" -t funkenschlag ./site
#   docker run --rm -p 8080:8080 funkenschlag
#
# CHECK_LIVE=1 (set by the CI for the release image) makes placeholders such as
# [Vorname Nachname] or example.org a build error, so an incomplete Impressum never ships,
# and requires GIT_COMMIT (the image then serves it as /version.txt).

FROM node:26.15-alpine AS build
WORKDIR /app
# No Git hooks inside the image.
ENV LEFTHOOK=0
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG SITE_URL
ARG BASE_PATH=/
ARG CHECK_LIVE=0
ENV SITE_URL=$SITE_URL BASE_PATH=$BASE_PATH CHECK_LIVE=$CHECK_LIVE
RUN npx astro build
# Canonical addresses of the Markdown versions for nginx (docker/nginx.conf), outside dist/ so it is not served.
RUN node scripts/nginx-canonical.mjs > canonical.map
# Full Git commit of the image (the CI passes github.sha), served as /version.txt. Declared
# after the build so a new commit does not invalidate the cached build layer. Without it
# there is no version.txt; check-site rejects a malformed value and, with CHECK_LIVE=1,
# a missing one, so a release image always names its commit.
ARG GIT_COMMIT=
RUN if [ -n "$GIT_COMMIT" ]; then printf '%s\n' "$GIT_COMMIT" > dist/version.txt; fi \
 && node scripts/check-site.mjs

# Official nginx image: it gets security releases promptly (nginx-unprivileged was not
# rebuilt for weeks, see #33). Run it like nginx-unprivileged does: as user nginx (101),
# port 8080 (docker/nginx.conf), pid and temp files in /tmp so the root filesystem can
# stay read-only. apk upgrade picks up Alpine fixes published after the base image. The CI rebuilds
# this stage on every build (no-cache-filters: runtime in .github/workflows/ci-cd.yml): a cached
# layer would keep the packages of the day it was first built, and the security scan fails on
# fixes Alpine has already shipped. --ignore nginx keeps the nginx.org package of the base image:
# Alpine ships its own nginx with the same version number, and an upgrade to it brings Alpine's
# nginx.conf, which includes conf.d outside http {} (the image then fails with "server_tokens"
# directive is not allowed here). nginx itself is updated through the base image (Dependabot).
FROM nginx:1.30-alpine-slim AS runtime
RUN apk upgrade --no-cache --ignore nginx \
 && sed -i -e '/^user /d' -e 's,^pid .*,pid /tmp/nginx.pid;,' /etc/nginx/nginx.conf \
 && sed -i '/^http {/a\    client_body_temp_path /tmp/client_temp;\n    proxy_temp_path /tmp/proxy_temp;\n    fastcgi_temp_path /tmp/fastcgi_temp;\n    uwsgi_temp_path /tmp/uwsgi_temp;\n    scgi_temp_path /tmp/scgi_temp;' /etc/nginx/nginx.conf
USER 101
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/canonical.map /etc/nginx/canonical.map
# Check the whole nginx configuration (the package nginx.conf after the sed patches above plus our
# default.conf) as the user that runs it, so a broken configuration fails the image build instead of
# the container start in the browser tests.
RUN nginx -t
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
