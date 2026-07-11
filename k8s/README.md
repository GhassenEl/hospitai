# Build images then apply:
#   docker build -t hospitai-backend:latest ./backend
#   docker build -t hospitai-ai:latest ./ai-service
#   docker build -t hospitai-frontend:latest ./frontend
#   kubectl apply -f k8s/hospitai.yaml
#   kubectl -n hospitai get svc
