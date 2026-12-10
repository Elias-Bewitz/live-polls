# Live Polls

A small polling app built as a **DevOps playground**: an Nx monorepo with an Angular frontend
and two REST backends in different languages, each owning its own Postgres database.

```
                 ┌──────────────────────────┐
  browser ─────▶ │ web  (Angular + nginx)   │
                 └──────┬─────────────┬─────┘
          /api/polls    │             │   /api/comments
                 ┌──────▼──────┐  ┌───▼───────────────┐
                 │ poll-api    │◀─│ comment-api       │  (checks poll exists
                 │ Spring Boot │  │ Node / Express    │   via REST before saving)
                 └──────┬──────┘  └───┬───────────────┘
                 ┌──────▼─────────────▼──────┐
                 │ Postgres: db polls, db comments │
                 └───────────────────────────┘
```

| Project       | Path                     | Stack                                 | Port                      |
| ------------- | ------------------------ | ------------------------------------- | ------------------------- |
| `web`         | `apps/web`               | Angular 22, served by nginx in Docker | 4200 dev / 8080 container |
| `poll-api`    | `apps/poll-api`          | Spring Boot 4, Java 21, JPA, Flyway   | 8080                      |
| `comment-api` | `apps/comment-api`       | Node, Express 5, `pg`                 | 3333                      |
| `models`      | `packages/shared/models` | Shared TS types (web + comment-api)   | –                         |

## REST API

**poll-api** (`/api/polls`)

| Method | Path                                           | Notes                   |
| ------ | ---------------------------------------------- | ----------------------- |
| GET    | `/api/polls`                                   | list                    |
| GET    | `/api/polls/{id}`                              |                         |
| POST   | `/api/polls`                                   | `{question, options[]}` |
| POST   | `/api/polls/{pollId}/options/{optionId}/votes` | atomic increment        |
| DELETE | `/api/polls/{id}`                              |                         |

Probes: `/actuator/health/liveness`, `/actuator/health/readiness`

**comment-api** (`/api/comments`)

| Method | Path                     | Notes                                                                               |
| ------ | ------------------------ | ----------------------------------------------------------------------------------- |
| GET    | `/api/comments?pollId=1` |                                                                                     |
| POST   | `/api/comments`          | `{pollId, author, text}`; calls poll-api, 404 if poll unknown, 503 if poll-api down |
| DELETE | `/api/comments/{id}`     |                                                                                     |

Probes: `/healthz` (liveness), `/readyz` (checks DB)

## Run locally

Requirements: Node 24+, JDK 21, Docker.

```sh
npm install
docker compose up -d postgres        # one Postgres, creates both DBs + users (tools/db/init.sql)

npx nx serve poll-api                # :8080
npx nx serve comment-api             # :3333
npx nx serve web                     # :4200, proxies /api/* (apps/web/proxy.conf.json)
```

Or everything at once: `npx nx run-many -t serve`.

## Common tasks

```sh
npx nx run-many -t build lint test typecheck     # what CI should run
npx nx affected -t build test                    # only what changed vs. main
npx nx graph                                     # project graph
npx nx run-many -t docker:build                  # build all 3 images (builds apps first)

# full stack in containers, served on :8080
npx nx run-many -t build prune && docker compose --profile full up --build
```

The Dockerfiles copy **pre-built artifacts** (`target/app.jar`, `dist/`), so the pattern is
"Nx builds, Docker packages". If you prefer self-contained multi-stage builds, that's a good
first exercise.

## Configuration (env vars, 12-factor style)

| Service     | Variable                  | Default                                                |
| ----------- | ------------------------- | ------------------------------------------------------ |
| poll-api    | `DB_URL`                  | `jdbc:postgresql://localhost:5432/polls`               |
|             | `DB_USER` / `DB_PASSWORD` | `polls` / `polls`                                      |
|             | `PORT`                    | `8080`                                                 |
| comment-api | `DATABASE_URL`            | `postgres://comments:comments@localhost:5432/comments` |
|             | `POLL_API_URL`            | `http://localhost:8080`                                |
|             | `PORT` / `HOST`           | `3333` / `localhost` (`0.0.0.0` in the image)          |
| web (nginx) | `POLL_API_URL`            | `http://poll-api:8080`                                 |
|             | `COMMENT_API_URL`         | `http://comment-api:3333`                              |

## DevOps roadmap ideas

Everything below is intentionally **not** set up yet:

- **GitHub Actions**: `nx affected` for lint/test/build, push images to Artifact Registry.
- **Terraform**: GKE cluster, Cloud SQL (Postgres), Artifact Registry, IAM / Workload Identity.
- **Helm**: one chart per service (or an umbrella chart); Deployments, Services, Ingress
  routing `/api/polls` → poll-api, `/api/comments` → comment-api, `/` → web; probes are ready.
- **Secrets**: DB credentials via Secret / External Secrets / Secret Manager.
- **Keycloak**: protect the APIs (Spring `oauth2-resource-server`, JWT check in Express) and
  log in from Angular (e.g. `angular-oauth2-oidc`); e.g. require login to create polls.
- **ArgoCD**: GitOps repo or `deploy/` folder with per-environment values.
- Extra: scale comment-api to N replicas, migrations as k8s Jobs, NetworkPolicies, HPA,
  observability (actuator/prometheus metrics), slimmer images (jlink, distroless).
