# Architecture and responsibilities

Browser → React pages/components → service API client → Spring REST controllers → domain services → JPA repositories → MySQL.
  
The auth service issues cryptographically random bearer tokens, stores their SHA-256 hashes and expiry, and verifies sessions for protected routes. Passwords are hashed using BCrypt. Request objects validate incoming data; the exception handler maps common validation and authorization errors to structured JSON. AI calls are issued only from the backend and the provider key is supplied through environment configuration.

Frontend development and production builds are isolated from backend builds. Local mode uses browser storage and is explicitly identified; connected mode calls REST endpoints. Backend integration tests use H2 rather than a live production database. Deployment configuration is in frontend/vercel.json and the backend Dockerfile; compose orchestrates the local database.

Environment variables: DB_URL, DB_USERNAME, DB_PASSWORD, ALLOWED_ORIGINS, OPENAI_API_KEY, OPENAI_MODEL, VITE_API_URL. Keep secrets on the backend.
