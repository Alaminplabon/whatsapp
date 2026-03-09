# WhatsApp Web REST API

Production-ready WhatsApp Web integration with REST API, real-time Socket.IO events, and React dashboard.

## Architecture

```
project/task/
├── api/          # Express.js backend (TypeScript)
│   └── src/
│       ├── controllers/   # Request handlers
│       ├── services/      # Business logic
│       ├── routes/        # API route definitions
│       ├── middlewares/   # Error handling, rate limiting, logging
│       ├── sockets/       # Socket.IO event handlers
│       ├── whatsapp/      # Baileys client & MongoDB auth store
│       ├── models/        # Mongoose schemas
│       ├── queue/         # Message queue for concurrency
│       ├── config/        # Environment & database config
│       └── utils/         # Logger, error classes
└── web/          # React frontend (TypeScript + Vite)
```

## Features

- **WhatsApp QR Authentication** — Scan QR code displayed in browser via Socket.IO
- **Session Persistence** — Sessions stored in MongoDB, survive server restarts
- **Auto Reconnection** — Exponential backoff reconnection on disconnect
- **REST API** — `POST /api/messages/send` to send WhatsApp messages
- **Message Queue** — Concurrent message processing with configurable concurrency
- **Rate Limiting** — 100 requests/minute per IP (configurable)
- **Structured Logging** — Pino logger with pretty-print in development
- **Real-time Events** — Socket.IO emits QR, connection status, and delivery status

## Prerequisites

- Node.js 20+
- MongoDB (local or Atlas)

## Setup

### 1. Backend API

```bash
cd task/api
cp .env.example .env    # Edit as needed
npm install
npm run dev
```

### 2. Frontend

```bash
cd task/web
npm install
npm run dev
```

### 3. Open Dashboard

Navigate to `http://localhost:5173` — scan the QR code with WhatsApp to authenticate.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | API server port |
| `MONGODB_URI` | `mongodb://localhost:27017/whatsapp-api` | MongoDB connection string |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed CORS origin |
| `RATE_LIMIT_WINDOW_MS` | `60000` | Rate limit window (ms) |
| `RATE_LIMIT_MAX` | `100` | Max requests per window |
| `LOG_LEVEL` | `info` | Pino log level |
| `NODE_ENV` | `development` | Environment mode |

## API Endpoints

### Send Message

```
POST /api/messages/send
Content-Type: application/json

{
  "phone": "8801XXXXXXXXX",
  "message": "Hello from API"
}
```

**Response:**
```json
{ "success": true, "message": "Message sent successfully" }
```

### Health Check

```
GET /api/health
```

## Testing

```bash
cd task/api
npm test
```

## Docker

```bash
docker-compose up
```

## Socket.IO Events

| Event | Direction | Payload |
|-------|-----------|---------|
| `qr` | Server → Client | QR code data URL (base64 image) |
| `status` | Server → Client | `connected` / `disconnected` / `reconnecting` / `waiting_for_scan` / `failed` |
| `message_status` | Server → Client | `{ id, phone, status }` |
