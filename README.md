
DocuFlow – Quick Setup
======================

Prerequisites
-------------
- Node.js 18+ and npm
- MongoDB (Atlas account or local instance)
- Python 3.10+ (optional, for the AI service)

Environment
-----------
1. Copy `.env.example` to `.env` and fill values:
	- `PORT=3000`
	- `MONGO_URI=...` (Atlas or local)
	- `JWT_SECRET=` a long random string

Database Options
----------------
- Atlas (recommended): create a free cluster → create a database user → get the connection string and set `MONGO_URI`.
- Local: install MongoDB Community Server (Windows) or run Docker `mongodb://localhost:27017/DocuFlow`.

Backend (Express)
-----------------
```bash
cd DocuFlow
npm install
npm run dev
```
Runs on `http://localhost:3000`.

Frontend (Vite React)
---------------------
```bash
cd DocuFlow/client
npm install
npm run dev
```
Opens on `http://localhost:5173` and calls API `http://localhost:3000`.

AI Service (Optional)
---------------------
Used to auto-detect document type on upload.
```bash
cd DocuFlow/ai_service.py
python -m venv .venv
source .venv/Scripts/activate
pip install -r requirements.txt
uvicorn ai_service:app --host 0.0.0.0 --port 8000
```
Ensure `best_mobilenetv3.pth` is present in the same folder.

Useful Notes
------------
- Uploads are stored in `DocuFlow/uploads` and served from `/uploads`.
- API base path: `http://localhost:3000/api/v1` for auth/user; documents under `http://localhost:3000/api/documents`.
- If the AI service is not running, document creation will fail.

