# AI Digital Twin Guardian 🛡️

AI Digital Twin Guardian is an enterprise-grade cybersecurity platform that protects individuals from unauthorized facial likeness misuse, deepfakes, morphs, NCII (Non-Consensual Intimate Images), and identity catfishing scams. 

The platform offers a state-of-the-art multi-model voting system, explainable AI anomaly detection, cryptographic evidence logging, automatic cybercrime complaint drafting, and a public-facing API for social networks and banks.

---

## Key Features

1. **Biometric Face Twin Registry**: Allows users to enroll authorized face images. Validates focus quality and rejects blurred frames or multiple faces. Generates 128d facial embeddings encrypted with AES-256.
2. **AI Detection Voting Consensuses**: Runs independent detection algorithms (Deepfake, Face Swap, Morphing, NSFW/Explicit, and Manipulation checks) and aggregates them using a weighted voting matrix.
3. **Explainable AI (XAI)**: Identifies specific anomalies (GAN traces, lighting imbalances, blending borders, eye blinking irregularities) and overlays an interactive 8x8 pixel density heatmap.
4. **Digital Evidence Vault**: Seals scanned media hashes (SHA-256) and AI logs under immutable chain-of-custody metadata records.
5. **Cybercrime Desk**: Generates Police Reports, Federal Complaint drafts, platform DMCA takedowns, and downloads sealed PDF dossiers.
6. **Guardian Protection API**: Offers a REST endpoint for voluntary integration by social networks, messaging platforms, and banks to verify media before publication.

---

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Material UI, Recharts, Lucide Icons.
- **Backend**: FastAPI (Python), SQLAlchemy ORM, PyJWT, PyOTP (MFA), ReportLab (PDFs).
- **Database**: PostgreSQL (Relational schema).
- **Caching**: Redis (Rate limiting and session storage).
- **Containerization**: Docker & Docker Compose.

---

## Quick Start (Local Execution)

### Prerequisites
- Python 3.12+
- Node.js v20+

### 1. Launch Backend
```bash
cd backend
python -m venv venv
# Windows
.\venv\Scripts\activate
# Unix
source venv/bin/activate

pip install -r requirements.txt
# Starts on http://localhost:8000
uvicorn app.main:app --reload
```
- Open **Swagger Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
- Open **ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)

### 2. Launch Frontend
```bash
cd frontend
npm install
# Starts on http://localhost:3000
npm run dev
```

---

## Docker Orchestration (Production Ready)

To launch the complete infrastructure (FastAPI App, React Frontend, PostgreSQL DB, Redis Cache):

```bash
docker-compose up --build
```
- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend API: [http://localhost:8000](http://localhost:8000)

---

## Automated Testing Suite

We provide unit and integration tests using `pytest` and SQLite in-memory databases to verify the APIs.

```bash
cd backend
# Windows activate venv then run
pytest
```
Tests check:
- Registration, duplicate registers, password hashes, and login.
- Biometric registration, upload constraints, blur checking, deletion.
- Scanning, deepfake detection, risk calculations, report generators, and Guardian voluntary API.
