# Deployment Guide

![Deployment & CI Pipeline](diagrams/12-deployment-ci-pipeline.png)

## 1. Vercel + Neon Serverless PostgreSQL (Production)
1. Provision a Neon PostgreSQL database and copy the pooled `DATABASE_URL`.
2. Import the repository into Vercel (`vercel.json` pre-configures Next.js and the Mumbai `bom1` region for low latency across Uttar Pradesh).
3. Configure environment variables in Vercel Project Settings (refer to `.env.example`):
   - `DATABASE_URL`
   - `TAANA_RUNTIME_MODE=production`
   - `AUTH_SECRET` (generate via `openssl rand -hex 32`)
   - `PROVENANCE_SIGNING_SECRET` (generate via `openssl rand -hex 32`)
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL=gemini-2.5-flash`
4. Run migrations against Neon:
   ```bash
   DATABASE_URL="postgres://..." npm run db:migrate
   ```

## 2. Local Zero-Credential Demonstration Mode
No external services required:
```bash
npm install
npm run db:migrate
npm run db:seed
npm run build
npm run start
```
The embedded PGlite PostgreSQL database persists automatically to `.taana-demo-pg/`.
