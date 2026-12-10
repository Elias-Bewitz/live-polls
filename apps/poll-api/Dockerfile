# Build the jar first: `npx nx build poll-api` (outputs target/app.jar),
# then `npx nx docker:build poll-api`.
FROM eclipse-temurin:21-jre-alpine

RUN addgroup -S app && adduser -S app -G app
USER app
WORKDIR /app

COPY target/app.jar app.jar

ENV PORT=8080
EXPOSE 8080

# Liveness:  /actuator/health/liveness
# Readiness: /actuator/health/readiness
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
