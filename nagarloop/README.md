# NagarLoop – Smart Civic Engagement Platform

**Tagline:** Report it. Track it. Improve your neighbourhood.

## Tech Stack
- **Frontend:** React.js, Vite, Tailwind CSS, Lucide Icons, Recharts, Leaflet (OpenStreetMap), Web Speech API, Multilingual (EN / KN / HI), Dark Mode
- **Backend:** Node.js, Express.js, MongoDB (Mongoose), JWT Auth, Multer, QRCode

## How to Run Locally in VS Code

### 1. Start MongoDB
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017/nagarloop` (or set `MONGO_URI` in `server/.env`).

### 2. Configure and start Backend (`nagarloop/server`)
```bash
cd nagarloop/server
npm install
```
Copy `.env.example` to `.env` and set `JWT_SECRET` to a private random secret before starting:
```bash
# Windows PowerShell
Copy-Item .env.example .env
# macOS/Linux
cp .env.example .env
```
Replace the `JWT_SECRET` placeholder in `.env`, then run:
```bash
npm run dev
```
The server automatically seeds realistic Bengaluru demo data on first startup and runs on `http://localhost:5000`.

### 3. Start Frontend (`nagarloop/client`)
Open a second terminal in VS Code:
```bash
cd nagarloop/client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### Demo Credentials
- **Admin:** `admin@nagarloop.in` / `admin123`
- **Worker / Field Officer:** `worker@nagarloop.in` / `worker123`
- **Citizen:** `citizen@nagarloop.in` / `citizen123`
