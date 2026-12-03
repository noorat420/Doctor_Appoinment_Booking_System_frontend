# DocAppointment – Frontend

React web app for a clinic appointment system. It has three separate portals: **patients** find a doctor and book a time, the **clinic manager** runs doctors, schedules and every booking, and **doctors** see their own upcoming appointments.

Backend API: [Doctor_Appoinment_Booking_System_backend](https://github.com/noorat420/Doctor_Appoinment_Booking_System_backend)

## Features

### Public site
- Landing page with specialties, how booking works, and sign-in / sign-up links
- Patient sign-up with name, email, mobile (WhatsApp) number and password

### Patient portal (`/patient`)
- **Home:** greeting, next appointment, doctor search
- **Find a doctor:** search by name or specialty, filter by care area
- **Doctor page:** profile header (designation, specialty, qualifications, about), next available time, and a two-step picker (date strip, then morning / afternoon / evening times)
- **Booking:** confirm dialog, then a success screen saying whether the WhatsApp confirmation is on its way
- **My appointments:** upcoming and past visits, cancel upcoming ones
- **Profile:** account details and the WhatsApp number used for confirmations

### Doctor portal (`/doctor`)
- Opens on **today's** appointments, with the next patient highlighted
- 31-day date strip (today + 30 days) showing booking counts per day, previous/next-day buttons and a date picker
- Read-only and refreshes every minute; schedule changes go through the clinic manager

### Manager portal (`/manager`)
- **Appointments:** every booking across all doctors; filter by doctor, date and status; book for a patient; cancel any booking; see patients who couldn't be reached on WhatsApp and need a call
- **Doctors:** add and edit doctors (login, designation, specialty, qualifications, about, WhatsApp number), activate and deactivate
- **Schedule & slots:** weekly slot grid per doctor, bulk slot generator (date range, weekdays, hours, slot length, break), block or reopen single slots or a whole day

### Every portal
- Separate sign-in per role; signing in with the wrong role's account is refused
- Show/hide toggle on password fields
- **Forgot password:** a 6-digit code is sent to the account's WhatsApp number, then the user sets a new password in the same dialog
- Times in 12-hour format (e.g. 2:30 PM); dates and times are the clinic's local time, whatever the browser's timezone
- Session-expiry handling, form validation that matches the API's rules, toasts, skeleton loaders, page transitions, responsive layouts with a bottom nav on mobile

## Tech stack
- **React 19** with **Vite 7**
- **React Router 7** (lazy-loaded portal per role)
- **Tailwind CSS 4**
- **Framer Motion** for transitions
- **React Hook Form** + **Zod** for forms and validation
- **Axios** with auth and error-normalising interceptors

## Getting started

Requires Node.js 18+ and the backend running locally (default `http://127.0.0.1:5000`).

```bash
git clone https://github.com/noorat420/Doctor_Appoinment_Booking_System_frontend.git
cd Doctor_Appoinment_Booking_System_frontend
npm install
npm run dev            # http://localhost:5173
```

Optional `.env`:

```env
VITE_API_URL=http://127.0.0.1:5000
VITE_CLINIC_TIMEZONE=Asia/Kolkata
```

| Script | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint |

### First run
1. On the backend, create a manager: `flask --app app create-manager --name "…" --email … --phone …`
2. Sign in at `/manager/login`, add a doctor, then create slots under **Schedule & slots**.
3. Sign up as a patient at `/register` and book one of those slots.
4. Sign in as the doctor at `/doctor/login` to see the booking.

## Routes

| Path | Page |
|---|---|
| `/` | Landing page (signed-in users go to their portal) |
| `/login`, `/register` | Patient sign-in and sign-up |
| `/patient/home`, `/patient/doctors`, `/patient/doctors/:id`, `/patient/appointments`, `/patient/profile` | Patient portal |
| `/doctor/login`, `/doctor/today` | Doctor portal |
| `/manager/login`, `/manager/appointments`, `/manager/doctors`, `/manager/schedule` | Manager portal |

## Environment variables

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Backend base URL, no trailing slash | `http://127.0.0.1:5000` |
| `VITE_CLINIC_TIMEZONE` | Clinic timezone; must match the backend's `CLINIC_TIMEZONE` | `Asia/Kolkata` |

These are read when the app is **built**: after changing them on Vercel, redeploy.

## Deployment (Vercel)

1. Import the repository in Vercel (framework preset: Vite).
2. Set `VITE_API_URL` to the backend URL, e.g. `https://<service>.onrender.com`.
3. Deploy. `vercel.json` rewrites every path to `index.html` so deep links work.
4. Add the Vercel URL to the backend's `CORS_ORIGINS`.

The free Render backend sleeps when idle; the first request after a quiet spell can take up to a minute.

## Project layout

```
src/
├── app/            router, animated outlet
├── api/            axios instance (token, error normalisation, session expiry)
├── portals/
│   ├── public/     landing, patient sign-in and sign-up
│   ├── patient/    layout, nav, pages (home, doctors, doctor detail, appointments, profile)
│   ├── doctor/     layout, sign-in, schedule page
│   └── manager/    layout, sign-in, pages (appointments, doctors, schedule)
├── components/
│   ├── ui/         buttons, cards, inputs, password input, badges, toasts…
│   ├── auth/       login, register and forgot-password forms
│   ├── patient/    doctor card, specialty filter, slot picker
│   └── manager/    doctor form, booking dialog, slot grid, bulk slot form, WhatsApp status
├── services/       API calls per area (auth, patient, doctor, manager, appointments)
├── schemas/        Zod schemas (mirror the API's validation)
├── lib/            time (clinic timezone, 12-hour formatting), auth/session, phone, specialties
├── hooks/          useCurrentUser
└── routes/         ProtectedRoute (role guard)
```

## License

MIT
