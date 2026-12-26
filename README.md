# PrepMatrix
Mock interview practice with a dark violet interface, collaborative rooms and AI-supported feedback.

## Architecture
- `frontend/`: React 19, Vite, Lucide, responsive UI. Topic practice, scheduling, progress reports, WebRTC media and shared editor/chat using native WebSocket.
- `backend/`: Java 21, Spring Boot 3.5, Spring Data JPA, MySQL, WebSocket signaling, Bean Validation, hashed bearer sessions and BCrypt.
- `compose.yaml`: database and backend Docker services.
- `backend/src/test/`: H2-based API integration test for owner isolation, cancellation and feedback persistence.

The room relay supports two participants, with a random invite code acting as the room capability. Code changes and messages are sent to the other peer. Media stays peer-to-peer when possible, and camera/microphone access requires browser permission. No arbitrary code is executed; coding answers receive review, not runtime results. The AI endpoint is server-side and returns a labeled rubric when OPENAI_API_KEY is absent.

## Local setup
1. Copy `.env.example` to `.env` and set unique DB_PASSWORD and MYSQL_ROOT_PASSWORD. Set OPENAI_API_KEY and OPENAI_MODEL if you want model-generated reviews.
2. Run `docker compose up --build` from the repository root. Backend health: `http://localhost:8080/api/health`.
3. Copy `frontend/.env.example` to `frontend/.env.local`, set `VITE_API_URL=http://localhost:8080`, then `cd frontend && npm ci && npm run dev`.
4. Register an account, schedule an interview, open its room and use Copy invite to join from a second browser. Localhost or HTTPS is required for media permissions. Use headphones to avoid feedback.
5. Backend tests: `cd backend && mvn test`; frontend build: `cd frontend && npm ci && npm run build`.

## API
| Route | Method | Access |
|---|---|---|
| /api/health | GET | public |
| /api/auth/register, /login, /logout | POST | account/session |
| /api/interviews | GET/POST | authenticated |
| /api/interviews/{id}/cancel | PATCH | session owner |
| /api/ai/review | POST | authenticated |
| /api/reports | GET | report owner |
| /ws/room?room={randomCode} | WebSocket | invite holder |

## Vercel deployment
Project root: `frontend`, Vite, `npm ci`, `npm run build`, output `dist`. With no VITE_API_URL configured, scheduling and reports are browser-local and the video room provides a camera preview only. To enable server-side storage and partner video/collaboration, deploy the Dockerized Java backend to a persistent host with MySQL and HTTPS, specify its URL as VITE_API_URL and set ALLOWED_ORIGINS to the frontend's exact origin. Configure a TURN server for restrictive network environments before production. A single signaling instance is required until shared signaling infrastructure is added.

## Production hardening
Add email verification, password reset, rate limiting, account/session cleanup, monitoring, DB migrations, invite expiry and membership authentication, TURN credentials, distributed room state, abuse controls, and a privacy policy. Do not use AI feedback as a hiring decision. Do not embed or commit API keys.
