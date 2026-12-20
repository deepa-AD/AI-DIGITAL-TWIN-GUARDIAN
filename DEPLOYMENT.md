# Deployment Guide - AI Digital Twin Guardian

This guide describes how to configure, secure, and deploy the AI Digital Twin Guardian platform in a production cloud environment.

---

## 1. Environment Configurations

All sensitive parameters must be configured via environment variables.

| Key | Description | Example |
| :--- | :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@db-host:5432/db` |
| `REDIS_URL` | Redis connection URL | `redis://redis-host:6379/0` |
| `SECRET_KEY` | JWT signing secret | `3cb4d75d315993de79c93213038...` |
| `AES_SECRET_KEY` | AES-256 key for embeddings (32 characters) | `y2n6h2k8n4e5w0u1c3p8y6t4r2v9b1x7` |
| `SECURE_STORAGE_PATH` | Storage location for registered twin files | `/var/guardian/secure_storage` |

---

## 2. Docker & Container Security

In production:
1. **Unprivileged User**: Never run backend or frontend services inside containers as root. Specify `USER node` in Nginx/Node containers and create a dedicated app user for Python.
2. **Read-Only Root Filesystem**: Configure the container engine to run with a read-only root FS and mount the `SECURE_STORAGE_PATH` and logging directories (`/app/logs`, `/app/secure_storage`) as secure writable volumes.

---

## 3. Database Hardening (PostgreSQL)

1. **Encryption at Rest**: Turn on PostgreSQL Transparent Data Encryption (TDE) or utilize cloud-provider managed DB encryptions (AWS RDS KMS, GCP Cloud SQL encryption).
2. **Access Control**: Ensure the application connects via an unprivileged role with permissions limited strictly to its database tables.
3. **SSL/TLS Connections**: Force SSL connections in database queries by appending `?sslmode=require` to `DATABASE_URL`.

---

## 4. HTTPS & TLS Configuration

Expose the services only behind an HTTPS Reverse Proxy (such as Nginx, Traefik, or AWS ALB):
- Enforce **TLS 1.3** and disable legacy TLS 1.0/1.1 protocols.
- Apply secure headers:
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Content-Security-Policy: default-src 'self';` (customize for API URLs).

---

## 5. Rate Limiting and DDOS Prevention

- The backend service features a Redis rate-limiter check on all endpoint routes (defaulting to 100 requests per minute per IP).
- In production, set up rate-limiting rules at the load balancer or Cloudflare WAF level to block high-frequency attacks before they hit the app gateway.
