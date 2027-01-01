# student-management

nginx frontend + Node.js API + MySQL on AWS RDS, deployed to Kubernetes (namespace `student-mgmt`).

## Before deploying
1. Put the real RDS username and password in `k8s/rds-secret.yaml`. Do not commit them.
2. Check `DB_HOST` in `k8s/rds-configmap.yaml`.
3. Allow port 3306 from the cluster nodes in the RDS security group.
4. Label and taint one node for the API, and keep another untainted node for the frontend:

       kubectl label node <node> dedicated=student
       kubectl taint node <node> dedicated=student:NoSchedule

## Build and push (use your own Docker Hub name, and match it in k8s/)

    docker build -t abhidevops10/student-service:v2 student-service
    docker build -t abhidevops10/student-frontend:v2 frontend
    docker push abhidevops10/student-service:v2
    docker push abhidevops10/student-frontend:v2

## Deploy

    kubectl apply -f k8s/
    kubectl get svc frontend -n student-mgmt    # open the external address

`k8s/ingress.yaml` needs Traefik installed and `student.local` pointed at it. Skip it if you only use the load balancer.

## Monitoring (optional, needs kube-prometheus-stack released as `monitoring`)

    kubectl apply -f monitoring/

## spring-version/
A separate, unfinished Spring Boot version. It has no Java source or templates, so it cannot be built yet.
Add `src/main/java` and `src/main/resources/templates` before using it. It uses the `student-management` namespace.
