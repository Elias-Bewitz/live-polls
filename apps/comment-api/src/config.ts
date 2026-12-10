export const config = {
  host: process.env.HOST ?? 'localhost',
  port: Number(process.env.PORT ?? 3333),
  databaseUrl:
    process.env.DATABASE_URL ??
    'postgres://comments:comments@localhost:5432/comments',
  /** Base URL of poll-api. In Kubernetes this becomes the Service DNS name, e.g. http://poll-api:8080 */
  pollApiUrl: process.env.POLL_API_URL ?? 'http://localhost:8080',
};
