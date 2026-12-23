# Student management (frontend + student-service + AWS RDS)

## 1. One node group, two nodes: taint and label worker node 1 only
Do not add a label or taint on the node group, or both nodes get it.

    kubectl get nodes
    kubectl taint nodes <worker-node-1> dedicated=student:NoSchedule
    kubectl label nodes <worker-node-1> dedicated=student

If AWS replaces this node, run both commands again on the new node.

## 2. RDS
MySQL, same VPC as the cluster, initial database name studentdb, public access No.
Allow port 3306 from the cluster security group.

## 3. Build and push images (needs Docker and a Docker Hub account)
    export DOCKER_USER=<your-dockerhub-username>
    docker login
    docker build --platform linux/amd64 -t $DOCKER_USER/student-service:v1 student-service
    docker build --platform linux/amd64 -t $DOCKER_USER/student-frontend:v1 frontend
    docker push $DOCKER_USER/student-service:v1
    docker push $DOCKER_USER/student-frontend:v1

## 4. Put your image names in the k8s files (run once; Linux or Git Bash)
    sed -i "s/DOCKER_USER/$DOCKER_USER/; s/IMAGE_TAG/v1/" k8s/*-deployment.yaml

## 5. Install Traefik (ingress controller)
    helm repo add traefik https://traefik.github.io/charts
    helm install traefik traefik/traefik -n traefik --create-namespace

## 6. Deploy
    kubectl apply -f k8s/namespace.yaml
    kubectl -n student-mgmt create secret generic rds-secret \
      --from-literal=DB_HOST=<rds-endpoint> \
      --from-literal=DB_USER=<user> \
      --from-literal=DB_PASSWORD='<password>' \
      --from-literal=DB_NAME=studentdb
    kubectl apply -f k8s/

## 7. Check
    kubectl get pods -n student-mgmt -o wide
    kubectl get svc,ingress -n student-mgmt
    kubectl -n student-mgmt logs deploy/student-service

Open the frontend EXTERNAL-IP (on AWS it is a DNS name) in your browser.
