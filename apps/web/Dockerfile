# Build the app first: `npx nx build web` (outputs dist/browser),
# then `npx nx docker:build web`.
FROM nginxinc/nginx-unprivileged:alpine

ENV POLL_API_URL=http://poll-api:8080 \
    COMMENT_API_URL=http://comment-api:3333

COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY dist/browser /usr/share/nginx/html

EXPOSE 8080
