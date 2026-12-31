# syntax=docker/dockerfile:1
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY pom.xml .
COPY src ./src
ARG BUILD_ID
# "package" runs SonarQube (see pom.xml); a failed quality gate stops the build
RUN --mount=type=secret,id=sonar_token \
    echo "build $BUILD_ID" && \
    SONAR_TOKEN=$(cat /run/secrets/sonar_token) mvn -B clean package -Dsonar.scm.disabled=true

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /src/target/student-management.war app.war
USER 1000
EXPOSE 8080 8081
ENTRYPOINT ["java","-jar","app.war"]
