# TALENTFLOW — PRODUCTION DEPLOYMENT & INFRASTRUCTURE GUIDE

> **Purpose:** Provider-neutral operations and deployment reference for orchestrating Talentflow in staging and production environments (Docker, AWS, Vercel, Render, Railway, DigitalOcean).

---

## 1. Production Architecture Overview

In production, Talentflow can be deployed in two standard topologies:

### Topology A: Decoupled Cloud Hosting (Recommended)
- **Frontend SPA:** Hosted on a global static CDN (Vercel, Cloudflare Pages, Netlify, AWS S3 + CloudFront).
- **Backend API & WebSockets:** Hosted on a Node.js container service (Render, Railway, Fly.io, AWS ECS, DigitalOcean App Platform).
- **Database:** Managed MongoDB replica set (MongoDB Atlas).
- **Object Storage:** Persistent volume or cloud storage bucket (AWS S3, Cloudflare R2, Google Cloud Storage) for user file uploads (`/uploads`).

```
                    ┌───────────────────────────┐
                    │  CDN / Edge (Vercel/S3)   │
                    │   React 18 Static Bundle  │
                    └─────────────┬─────────────┘
                                  │ HTTPS API Requests & WSS
                                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                 NODE.JS CONTAINER RUNTIME (Docker / Render / ECS)            │
│                 Express REST API Server + Socket.IO (Port 5000)             │
└───────────────────────┬─────────────────────────────┬───────────────────────┘
                        │ Mongoose TLS                │ Local Volume or S3
                        ▼                             ▼
         ┌────────────────────────────┐         ┌─────────────────────────────┐
         │     MONGODB ATLAS REPLICA  │         │   PERSISTENT STORAGE VOLUME │
         │      Encrypted at Rest     │         │   Resumes, Avatars, Files   │
         └────────────────────────────┘         └─────────────────────────────┘
```

### Topology B: Monolithic Node.js Container
- Express serves both the REST API routes (`/api/*`) and compiled static assets (`client/dist/*`).
- Ideal for single-instance Docker deployments or dedicated VPS virtual machines (Ubuntu / Nginx reverse proxy).

---

## 2. Environment Variables Specification

Configure the following variables in your production environment settings (do NOT commit secrets to Git):

### Backend (`server/.env` or Container Environment)

| Variable | Required | Example / Format | Purpose |
|---|:---:|---|---|
| `NODE_ENV` | **Yes** | `production` | Enables production optimizations, disables stack trace leaking in HTTP errors. |
| `PORT` | **Yes** | `5000` | Port on which Express and Socket.IO listen (often auto-assigned by cloud hosts). |
| `MONGODB_URI` | **Yes** | `mongodb+srv://<user>:<pwd>@cluster.mongodb.net/talentflow?retryWrites=true&w=majority` | Connection string to MongoDB Atlas replica set. |
| `JWT_SECRET` | **Yes** | `a_cryptographically_secure_random_string_min_32_chars` | Signing key for HMAC SHA-256 JWT sessions. |
| `JWT_EXPIRES_IN` | No | `7d` | Token expiration lifespan (defaults to `7d`). |
| `CLIENT_URL` | **Yes** | `https://talentflow.example.com,https://app.talentflow.example.com` | Whitelisted frontend origins for CORS and Socket.IO. Comma-separated. |
| `CORS_ORIGIN` | No | `https://talentflow.example.com` | Alias for `CLIENT_URL`. |
| `GEMINI_API_KEY` | No | `AIzaSy...` | Google Gemini API key for structured resume parsing and AI chat assistants. |

### Frontend (`client/.env` or Build-time Environment)

| Variable | Required | Example / Format | Purpose |
|---|:---:|---|---|
| `VITE_API_URL` | No | `/api` (if proxied) or `https://api.talentflow.example.com/api` | Base URL for Axios REST API calls. |
| `VITE_SOCKET_URL` | No | `https://api.talentflow.example.com` | Base URL for Socket.IO WebSocket connections. |

---

## 3. Database Setup: MongoDB Atlas

1. Create a cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user with read/write permissions on the `talentflow` database.
3. In **Network Access**, add the IP addresses of your backend application servers (or `0.0.0.0/0` with secure credentials).
4. Copy the connection string and assign it to `MONGODB_URI` in your backend configuration:
   ```env
   MONGODB_URI=mongodb+srv://talentflow-admin:StrongPassword123!@cluster0.abcde.mongodb.net/talentflow?retryWrites=true&w=majority
   ```
5. *(Optional)* Seed initial job postings:
   ```bash
   cd server
   npm run seed
   ```

---

## 4. Build & Startup Commands

### Monorepo Root
```bash
# Install all dependencies across client and server
cd server && npm install && cd ../client && npm install && cd ..

# Compile client production bundle
npm run build

# Start production server
npm start
```

### Standalone Backend Container
```bash
cd server
npm install --omit=dev
npm start
```

### Standalone Frontend (CDN / Vercel)
```bash
cd client
npm install
npm run build
# Publish directory: client/dist
```

---

## 5. Persistent Upload Storage Requirements

Talentflow stores user-uploaded binaries (candidate resumes, profile photos, team task attachments) in `server/uploads/`:
- `server/uploads/profiles/`: Candidate and recruiter circular avatar photos.
- `server/uploads/workspace/`: Collaborative team project deliverables and attachments.
- `server/uploads/resume-*.pdf`: Candidate and employee resumes.

> [!WARNING]
> Ephemeral cloud hosting providers (e.g. basic Heroku dynos or free-tier Render containers) wipe local disk storage upon container restarts or redeployments. For production environments, mount a **persistent storage volume** to `server/uploads` or configure an S3-compatible cloud object storage bucket.

---

## 6. Health Checks & Monitoring

The server exposes a standardized health probe for cloud load balancers and orchestrators:

```http
GET /api/health
```

**Expected Response (`HTTP 200 OK`):**
```json
{
  "status": "healthy",
  "service": "Talentflow AI Recruitment & Talent Management API",
  "version": "1.0.0",
  "timestamp": "2026-11-27T18:00:00.000Z",
  "uptime": 3600,
  "environment": "production"
}
```

---

## 7. Production Troubleshooting Checklist

| Symptom | Cause | Solution |
|---|---|---|
| `CORS error: Origin ... not permitted` | Browser origin not whitelisted in `CLIENT_URL`. | Add your frontend production domain to `CLIENT_URL` in `server/.env` (comma-separated). |
| `connect ECONNREFUSED` on startup | Database unreachable. | Verify `MONGODB_URI` network access permissions and firewall rules in MongoDB Atlas. |
| Socket connection failed in chat | WebSocket URL mismatch. | Ensure `VITE_SOCKET_URL` points to your backend domain with HTTPS/WSS enabled. |
| Resumes vanish after container restart | Ephemeral disk without persistent volume. | Mount a persistent storage volume to `server/uploads/`. |
| 401 Unauthorized loops | Missing or mismatched `JWT_SECRET`. | Ensure `JWT_SECRET` is static across backend restarts and matches across container instances. |
| SPA 404 on browser refresh | Client-side routing not redirected to `index.html`. | Configure rewrite rules in Nginx (`try_files $uri /index.html;`) or `vercel.json` (`"rewrites": [{"source": "/(.*)", "destination": "/index.html"}]`). |
