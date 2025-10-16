# LifeSaver – AI Emergency Assistance System

A responsive MERN app to trigger SOS alerts to your emergency contacts via SMS/WhatsApp, share live GPS location, auto-detect the voice keyword "help" with TensorFlow.js, and find nearby hospitals using Google Maps.

## Tech Stack
- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express
- Database: MongoDB Atlas
- Alerts: Twilio (SMS/WhatsApp)
- Maps: Google Places API (Nearby Search)
- AI: TensorFlow.js (Speech Commands)
- Scheduler: node-cron (re-alert every 2 minutes)
- Hosting: Render (backend) + Vercel (frontend)

## Folder Structure
```
LifeSaver/
├── backend/
│   ├── server.js
│   ├── config/db.js
│   ├── routes/
│   ├── controllers/
│   ├── models/
│   ├── utils/
│   └── package.json
├── frontend/
│   ├── src/
│   └── package.json
└── README.md
```

## Features
- JWT authentication (register, login, profile)
- Manage emergency contacts (add/update/delete)
- Emergency button triggers alert (SMS/WhatsApp) with optional live location link
- Voice detection for "help" using TensorFlow.js
- Nearby hospitals search via Google Places API
- Re-alert every 2 minutes while alert is active
- Responsive dashboard (mobile-friendly)

---

## Environment Variables
Create a `.env` file in `backend/` with:

```
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=super_secret_jwt_key

# Twilio
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_SMS_FROM=+1xxxxxxxxxx
TWILIO_WHATSAPP_FROM=whatsapp:+1xxxxxxxxxx
# sms | whatsapp (choose one default). You can set per-number formatting on UI too.
TWILIO_CHANNEL=sms
# Used to auto-prefix numbers without +, e.g., +91 for India
TWILIO_DEFAULT_COUNTRY=+1

# Google Maps
GOOGLE_MAPS_API_KEY=AIzaSyxxxxxxxxxxxxxxxxxxxxxxxx
```

Create a `.env` file in `frontend/` (or Vite env) with:

```
VITE_API_BASE=http://localhost:5000
VITE_GOOGLE_MAPS_API_KEY=AIzaSyxxxxxxxxxxxxxxxxxxxxxxxx
```

For Vercel/Render, add the same variables in their dashboard settings.

---

## Installation

### Backend
```
cd LifeSaver/backend
npm install
npm run dev
```
The server runs at `http://localhost:5000`.

### Frontend
```
cd LifeSaver/frontend
npm install
npm run dev
```
The app runs at `http://localhost:5173`.

---

## API Endpoints

- POST `/api/users/register` — body: `{ name, email, password, bloodGroup?, allergies?, diseases? }`
- POST `/api/users/login` — body: `{ email, password }`
- GET `/api/users/profile` — header: `Authorization: Bearer <token>`

- GET `/api/contacts` — header: Bearer token
- POST `/api/contacts` — body: `{ name, phone, relation? }`
- PUT `/api/contacts/:id` — body: any of `{ name, phone, relation }`
- DELETE `/api/contacts/:id`

- POST `/api/alerts/trigger` — body (optional): `{ lat, lng, accuracy }`
- POST `/api/alerts/cancel`
- POST `/api/alerts/location` — body: `{ lat, lng, accuracy }`
- GET `/api/alerts/hospitals?lat=..&lng=..`

---

## Twilio Free Tier Setup
1. Create a Twilio account and get a trial number.
2. Verify your own phone number(s) to receive trial messages.
3. For SMS, use `TWILIO_SMS_FROM` with the trial number.
4. For WhatsApp, follow Twilio Sandbox setup and use `TWILIO_WHATSAPP_FROM` like `whatsapp:+14155238886`. Set `TWILIO_CHANNEL=whatsapp` to default to WhatsApp sends.
5. Enter contact numbers in E.164 format, e.g., `+919876543210`. For WhatsApp explicitly you may use `whatsapp:+919876543210`.

## Google Maps API
- Enable Places API, Maps Embed API.
- Use `GOOGLE_MAPS_API_KEY` in backend for Places Nearby Search.
- Use `VITE_GOOGLE_MAPS_API_KEY` in frontend to render an embedded map (non-billable for simple embed). The `$200 free credit` typically covers development usage.

## MongoDB Atlas
- Create a free cluster, allow access from your IP or 0.0.0.0/0 for dev, create a database user.
- Copy connection string to `MONGO_URI`.

---

## Deployment

### Backend on Render
- New Web Service from your repo.
- Build command: `npm install`
- Start command: `npm start`
- Add environment variables under Settings.

### Frontend on Vercel
- Import the `frontend` directory.
- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_API_BASE` to your Render backend URL and `VITE_GOOGLE_MAPS_API_KEY`.

---

## Notes
- Voice detection runs in-browser using TensorFlow.js Speech Commands. Accuracy depends on mic and environment; you can adjust `probabilityThreshold` in `VoiceListener.jsx`.
- Cron re-alert avoids sending more than once every 2 minutes per active user.
- For production, consider moving cron to a worker or using queues.
