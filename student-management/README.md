# student-management

Copy your own `src/main/java` and `src/main/resources/templates` into this project.
Merge `application.properties` with yours.

Replace <RDS_ENDPOINT>, <DB_USERNAME>, <DB_PASSWORD> and <ACCOUNT_ID> in k8s/.

Order: install add-ons, taint node group, `mvn clean package`, docker build and push,
`kubectl apply -f k8s/`.
