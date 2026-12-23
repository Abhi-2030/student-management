# Student management (2 microservices)

- frontend: nginx website (LoadBalancer service)
- student-service: Node.js API, runs only on the chosen node

## 1. Taint and label one node (do this first; needs 2+ worker nodes)
    kubectl get nodes
    kubectl taint nodes <node-name> dedicated=student:NoSchedule
    kubectl label nodes <node-name> dedicated=student

The taint keeps other pods off the node. The toleration lets student-service in.
The nodeSelector makes sure it goes there.

## 2. Install an ingress controller (Traefik)
    helm repo add traefik https://traefik.github.io/charts
    helm install traefik traefik/traefik -n traefik --create-namespace

## 3. Jenkins
Jenkins needs docker, kubectl and the Docker Pipeline tools on the agent.
Add credentials: `dockerhub` (username/password) and `kubeconfig` (secret file).
Set DOCKER_USER in the Jenkinsfile, push to Git, create a Pipeline job.

## 4. Check
    kubectl get pods -n student-mgmt -o wide
    kubectl get svc,ingress -n student-mgmt

Open the frontend EXTERNAL-IP, or add "<traefik-external-ip> student.local" to your hosts file.
On minikube run `minikube tunnel`. On bare metal/kubeadm install MetalLB, or EXTERNAL-IP stays pending.


## 5. AWS RDS (do this before running the pipeline)
1. RDS > Create database > MySQL. Set "Initial database name" to studentdb.
2. Use the same VPC as your Kubernetes nodes. Public access: No.
3. In the RDS security group, allow port 3306 from the worker nodes' security group.
4. Create the namespace and secret (never put the password in Git):

       kubectl apply -f k8s/namespace.yaml
       kubectl -n student-mgmt create secret generic rds-secret \
         --from-literal=DB_HOST=<rds-endpoint> \
         --from-literal=DB_USER=<user> \
         --from-literal=DB_PASSWORD='<password>' \
         --from-literal=DB_NAME=studentdb

If the pod keeps restarting: kubectl -n student-mgmt logs deploy/student-service
