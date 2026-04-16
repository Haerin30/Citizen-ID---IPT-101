# 🏥 E-Health Citizen ID — Philippines

A full-featured e-health platform for Filipino citizens. Book doctors, manage medical records, and carry a digital Health ID with QR code.

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔐 OTP Login | Email OTP via Supabase Auth (free, unlimited) |
| 🗺️ Doctor Map | Leaflet.js + OpenStreetMap (no API key needed) |
| 📋 Medical Records | Personal info, meds, history, labs, vaccines |
| 📅 Appointments | Book, reschedule, cancel, reminders |
| 📲 QR Health ID | Auto-expiring QR code (5 min), regenerate anytime |
| 🚨 Emergency | SOS button, medical alerts, nearby ERs |
| 📱 Responsive | Mobile bottom nav + PC sidebar |

---

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment (optional — app works in mock mode without this)
```bash
cp .env.example .env
# Edit .env and add your Supabase credentials
```

### 3. Run the app
```bash
npm run dev
```

Open http://localhost:5173

---

## 🔑 Supabase Setup (for real OTP emails)

1. Go to [supabase.com](https://supabase.com) → Create free project
2. **Settings → API** → Copy `Project URL` and `anon/public` key
3. Paste into your `.env` file
4. **Authentication → Providers → Email** — already enabled by default ✓
5. (Optional) **Authentication → Email Templates** — customize your OTP email

> **Free tier:** Unlimited email OTPs, 50,000 monthly active users, no credit card needed.

---

## 🟡 Mock Mode (no setup needed)

If you don't add Supabase credentials, the app runs in **Mock Mode**:
- Enter **any** email or phone number
- OTP code is always **`123456`**
- Everything works without internet

---

## 📁 Project Structure

```
src/
├── components/
│   └── AppLayout.jsx      # Sidebar + mobile bottom nav
├── data/
│   └── db.json            # ← Edit this as your database!
├── hooks/
│   └── useAuth.jsx        # Auth context (Supabase + mock)
├── lib/
│   └── supabase.js        # Supabase client config
├── pages/
│   ├── LoginPage.jsx      # OTP login (email + phone)
│   ├── HomePage.jsx       # Dashboard
│   ├── BookPage.jsx       # Doctor search + map + booking
│   ├── AppointmentsPage.jsx
│   ├── RecordsPage.jsx    # All medical records
│   ├── MedsPage.jsx       # Medications
│   ├── VaccinesPage.jsx   # Vaccination history
│   ├── EmergencyPage.jsx  # SOS + emergency info
│   ├── QRPage.jsx         # Digital Health ID + QR
│   └── ProfilePage.jsx    # User profile + settings
├── App.jsx                # Router
└── index.css              # Design system
```

---

## 🗄️ Editing Your Data

All mock data lives in **`src/data/db.json`**. Edit it to:

- **Add doctors:** Add entries to the `doctors` array (include `lat`/`lng` for map pins)
- **Edit your profile:** Change values in `user` object
- **Add medications/vaccines/history:** Add to the respective arrays

---

## 🏗️ Build for Production

```bash
npm run build
# Output is in /dist — deploy to Vercel, Netlify, etc.
```

---

## 📦 Tech Stack

- **React 18** + **Vite 5**
- **React Router v6** — client-side routing
- **Supabase Auth** — OTP authentication
- **Leaflet.js + OpenStreetMap** — free maps, no API key
- **QR Server API** — free QR code generation
- **Lucide React** — icons
- **Custom CSS** — no UI library, pixel-perfect to wireframe

---

## 🔮 Next Steps / Extending

- **Real database:** Connect Supabase tables for real doctor/patient data
- **Push notifications:** Add web push for appointment reminders
- **Camera QR scanner:** Use device camera to scan citizen QR codes
- **Doctor portal:** Separate login for doctors to view patient records after permission grant
- **PhilHealth integration:** Connect to official PhilHealth APIs
