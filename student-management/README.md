# student-management

    Jenkinsfile          CI/CD pipeline (Node.js + nginx app)
    student-service/     API
    frontend/            web page (nginx)
    k8s/                 deployed by the pipeline (k8s/optional is not)
    monitoring/          Prometheus ServiceMonitor, applied by hand
    spring-version/      Spring Boot version: pom.xml, Jenkinsfile (needs Java source)

## 1. Jenkins server
Install Docker, kubectl and AWS CLI, and let the `jenkins` user run Docker.
Plugins: Pipeline, Git, Credentials Binding, Timestamper.

## 2. Jenkins credentials (use these IDs)
| ID | Type | Value |
|---|---|---|
| dockerhub-creds | Username with password | Docker Hub user and access token |
| rds-creds | Username with password | RDS user and password |
| kubeconfig | Secret file | kubeconfig for the EKS cluster (its AWS identity needs cluster access) |

## 3. Cluster and database, once
    kubectl label node <node> dedicated=student
    kubectl taint node <node> dedicated=student:NoSchedule
Keep a second, untainted node for the frontend. Set DB_HOST in `k8s/rds-configmap.yaml`
and allow port 3306 from the nodes in the RDS security group.

## 4. Pipeline job
Push this folder to Git. New Item > Pipeline > Pipeline script from SCM > Git > your repo,
Script Path `Jenkinsfile`, then Build Now.

## Spring Boot version
Add `spring-version/src/main/java` and `templates` first. Also needs Maven, JDK 21,
the SonarQube Scanner plugin with a server named `sonarqube`, an ECR repository
`student-management`, and an IAM role allowed to push to it.
