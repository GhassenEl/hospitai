# HospitAI — Gestion hospitalière intelligente

Plateforme complète : **Angular** · **Node.js** · **React Native** · **MongoDB** · **STM32/ESP32** · **Python (YOLO/TF)** · **MQTT** · **Docker** · **Kubernetes** · **Grafana** · **JWT**.

## Architecture

```
Angular (4700) ──► Node API (5700) ──► MongoDB
                       │
                       ├── MQTT (Mosquitto 1883) ◄── ESP32 / STM32
                       ├── AI Python (5800) YOLO/TF simulé
                       └── JWT auth
React Native (Expo) ──► Node API
Grafana (3200) + Prometheus
Docker Compose / Kubernetes
```

## Démarrage rapide (local)

### Option A — scripts Windows
```bat
scripts\start-local.bat
```

### Option B — manuelle
```bash
# Terminal 1 — IA
cd ai-service
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 5800

# Terminal 2 — API (fallback mémoire si Mongo absent)
cd backend
npm install
npm start

# Terminal 3 — Angular
cd frontend
npm install
npx ng serve --port 4700
```

- Frontend : http://127.0.0.1:4700  
- API : http://127.0.0.1:5700/health  
- IA : http://127.0.0.1:5800/health  

### Comptes JWT
| Email | Mot de passe | Rôle |
|-------|--------------|------|
| admin@hospitai.tn | HospitAI2026! | admin |
| doctor@hospitai.tn | HospitAI2026! | doctor |
| nurse@hospitai.tn | HospitAI2026! | nurse |

> Si MongoDB n’est pas lancé, l’API bascule automatiquement en **mode mémoire** (démo).

## Docker Compose

```bash
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:4700 |
| API | http://localhost:5700 |
| IA | http://localhost:5800 |
| Grafana | http://localhost:3200 (admin / HospitAI2026!) |
| MQTT | tcp://localhost:1883 |
| Mongo | localhost:27017 |

Simulateur IoT :
```bash
cd backend && npm install
node ../scripts/iot-simulator.js
```

## Kubernetes

```bash
docker build -t hospitai-backend:latest ./backend
docker build -t hospitai-ai:latest ./ai-service
docker build -t hospitai-frontend:latest ./frontend
kubectl apply -f k8s/hospitai.yaml
kubectl -n hospitai get svc
```

## Mobile React Native (Expo)

```bash
cd mobile
npm install
npx expo start --web
```

Pointer l’URL API vers `http://127.0.0.1:5700` (ou l’IP LAN du PC pour un téléphone).

## IoT

- `iot/esp32/main.ino` — Arduino ESP32 + PubSubClient
- `iot/stm32/main.c` — stub STM32 HAL / MQTT bridge
- Topics : `hospitai/iot/{deviceId}/telemetry|alert|cmd`

## IA Python

Endpoints :
- `GET /health`
- `POST /analyze` `{ "kind": "xray"|"ppe"|"fall", "inputLabel": "..." }`

Remplacer le simulateur par un vrai modèle YOLO (`.pt`) ou TensorFlow SavedModel.

## API principales

| Méthode | Route | Auth |
|---------|-------|------|
| POST | `/api/v1/auth/login` | non |
| GET | `/api/v1/stats` | JWT |
| GET | `/api/v1/patients` | JWT |
| GET | `/api/v1/devices` | JWT |
| GET | `/api/v1/alerts` | JWT |
| POST | `/api/v1/ai/analyze` | JWT |

## Licence

MIT
