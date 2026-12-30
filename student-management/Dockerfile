FROM eclipse-temurin:21-jre
WORKDIR /app
COPY target/student-management.war app.war
USER 1000
EXPOSE 8080 8081
ENTRYPOINT ["java","-jar","app.war"]
