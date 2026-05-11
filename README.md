# SecureShare

SecureShare is a secure cloud file-sharing prototype for zero-trust collaboration.

The application demonstrates:

- JWT-based authentication
- Role-based access control with `admin`, `owner`, and `viewer`
- Client-side encrypted file sharing
- Expiring download links
- S3-compatible private object storage through RustFS
- Admin monitoring with audit events
- AI Security Insights for local risk analysis and recommended actions

## Local Demo

Start infrastructure:

```bash
docker compose -f docker-compose-dev.yml up -d
```

Run backend:

```bash
cd src/backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -U pip
python -m pip install -e . fastapi-cli
alembic upgrade head
python -m uvicorn app.main:app --reload --host localhost --port 8000
```

Run frontend:

```bash
cd src/frontend
npm install
PUBLIC_BACKEND_API=http://localhost:8000 npm run dev -- --host localhost --port 5173
```

Open `http://localhost:5173`.

## Demo Highlights

1. Complete onboarding and create an admin account.
2. Create owner/viewer accounts from Admin > Users.
3. Upload an encrypted file as an owner.
4. Trigger one failed login or expired download attempt.
5. Open Admin > AI Insights to show the generated risk score, suspicious signals, and recommendations.
6. Open Admin > Audit to show the raw event trail behind the AI summary.
