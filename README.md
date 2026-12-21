# Aqua Shine Car Wash: Online Booking

Customer website, WhatsApp booking confirmation, and an admin dashboard for **Aqua Shine Car Wash, Kochi**.

```
aqua-shine-car-wash/
├── frontend/          React + Vite + TypeScript + Tailwind (customer site and admin dashboard)
├── backend/           Java 17 + Spring Boot 3 + Spring Data JPA + Spring Security
└── database/          MySQL setup script
```

---

## 1. What you need (Windows 11)

| Tool | Version | Download |
|------|---------|----------|
| JDK | 17 or newer (Temurin recommended) | https://adoptium.net |
| Maven | 3.9+ | https://maven.apache.org/download.cgi (or `winget install Apache.Maven`) |
| Node.js | 20 LTS or newer | https://nodejs.org |
| MySQL Server | 8.0+ (with MySQL Workbench, optional) | https://dev.mysql.com/downloads/installer/ |
| Git | any recent | https://git-scm.com |

Check your installs in PowerShell:

```powershell
java -version
mvn -version
node -v
npm -v
```

---

## 2. Create the database

1. Open **MySQL Workbench** (or the `mysql` command line) as root.
2. Open `database\create_database.sql` and **change the password** on the `CREATE USER` line.
3. Run the script. It creates the `aqua_shine` database and a limited user `aqua_app`.

---

## 3. Configure secrets (environment variables)

Secrets are never written into source files. Set them in the **same PowerShell window** you use to start the backend:

```powershell
$env:DB_USERNAME = "aqua_app"
$env:DB_PASSWORD = "the-password-you-set-in-step-2"
$env:DB_URL      = "jdbc:mysql://localhost:3306/aqua_shine?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata&characterEncoding=utf8"

# First admin account. Used only when no admin exists yet. Use 12+ characters.
$env:ADMIN_USERNAME = "admin"
$env:ADMIN_PASSWORD = "A-Long-Strong-Passphrase-2026"
```

To make these permanent, add them under *Settings → System → About → Advanced system settings → Environment Variables*.

---

## 4. Run the backend

```powershell
cd backend
mvn spring-boot:run
```

On first start the app creates the tables, the default settings, and 5 starter services. It listens on **http://localhost:8080**.

Quick check (in a second PowerShell window):

```powershell
curl.exe http://localhost:8080/api/services
```

---

## 5. Run the frontend

In a new PowerShell window:

```powershell
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**. The Vite dev server forwards `/api` requests to the backend, so no CORS setup is needed.

- Customer site: http://localhost:5173
- Admin login: http://localhost:5173/admin

To build a production bundle: `npm run build` (output in `frontend\dist`).

---

## 6. Things you must replace before going live

Every placeholder is marked in the code and listed here.

| What | Where | How to change |
|------|-------|---------------|
| **Business WhatsApp number** (currently `910000000000`) | Admin → *Schedule & Settings* | Enter it with country code, e.g. `919876543210` |
| **Service prices** (placeholder values) | Admin → *Services & Prices* | Edit and save each service |
| **Business name, address, phone, email** | `frontend/src/components/Layout.tsx`, `frontend/src/pages/Home.tsx` | Replace the `PLACEHOLDER` text |
| **Customer reviews** (sample text) | `frontend/src/lib/content.ts` | Replace with real, permission-cleared reviews |
| **Special offers** (sample text) | `frontend/src/lib/content.ts` | Replace with real offers |
| **Car photos** | `frontend/public/images/hero.jpg` and `frontend/public/images/services/*.jpg` | Add your own photos. Missing images fall back to a styled placeholder. Only use photos you have rights to. |
| **Admin password** | Environment variable | The `ADMIN_PASSWORD` value only creates the first admin. To change it later, see section 9. |

---

## 7. How the booking system protects against double bookings

- **Slots are calculated on the server** from business hours, slot length, service length, break time, working days, holidays, and the maximum number of simultaneous bookings.
- **Every booking write takes a database lock** on the settings row (`SELECT ... FOR UPDATE`). Two customers booking at the same moment are processed one after the other, and the second one is told the slot was just taken.
- **Prices are calculated on the server** from the service price and the vehicle multiplier (Hatchback 1.00, Sedan 1.10, SUV 1.25, Luxury 1.50). The price sent by the browser is never trusted.
- **Past dates and dates more than 60 days ahead are rejected**, as are non-working days and unavailable dates.
- **WhatsApp:** the confirmation page opens a `wa.me` link with the booking details pre-filled. The booking is only confirmed when the customer presses **Send** in WhatsApp. The app never sends WhatsApp messages on its own.

---

## 8. API overview

| Method | Path | Who | Purpose |
|--------|------|-----|---------|
| GET | `/api/services` | public | Active services and prices |
| GET | `/api/booking-options` | public | Hours, slot length, working days, vehicle types, WhatsApp number |
| GET | `/api/availability?date=YYYY-MM-DD&serviceId=1` | public | Free start times |
| POST | `/api/bookings` | public | Create a booking (returns the booking ID) |
| GET | `/api/admin/me` | admin | Check login |
| GET | `/api/admin/dashboard` | admin | Counts and revenue |
| GET | `/api/admin/bookings?status=&date=&q=` | admin | Search and filter bookings |
| PATCH | `/api/admin/bookings/{id}/status` | admin | Change status (Pending, Confirmed, Completed, Cancelled) |
| GET / PUT | `/api/admin/services[/{id}]` | admin | View and edit services and prices |
| GET / PUT | `/api/admin/settings` | admin | Hours, slots, breaks, working days, WhatsApp number |
| GET / POST / DELETE | `/api/admin/unavailable-dates[/{id}]` | admin | Holidays and closures |

Admin calls use HTTP Basic authentication. The browser stores the credentials in `sessionStorage` for the current tab only.

---

## 9. Changing the admin password

The first admin is created only when the `admin_users` table is empty. To change a password, either:

- run this in MySQL Workbench after generating a BCrypt hash, or
- delete the admin row (`DELETE FROM admin_users;`), set a new `ADMIN_PASSWORD`, and restart the backend.

A password-change screen is a sensible next feature.

---

## 10. Verification checklist

Run through these after setup:

- [ ] Customer can open the home page, services page, and booking page on a phone and a laptop.
- [ ] A booking can be completed from vehicle selection through to the confirmation page.
- [ ] The booked time disappears from the slot list when you refresh (or book the same slot in a second browser).
- [ ] Past dates and dates beyond 60 days cannot be selected.
- [ ] The **Send Confirmation on WhatsApp** button opens WhatsApp with the message filled in.
- [ ] The booking appears in MySQL: `SELECT booking_code, status, price FROM aqua_shine.bookings;`
- [ ] Admin login works with the wrong password (rejected) and the right password (accepted).
- [ ] In admin, changing a booking status to Cancelled frees its slot for customers.
- [ ] Changing a service price in admin shows up on the services page.

---

## 11. Known limitations and next steps

- **Backend not compiled in the build environment.** The sandbox used to create this project could not download Maven dependencies. Run `mvn clean package` on your machine first and send any errors you see.
- **No automated tests are included yet.** A good next step is a `BookingServiceTest` with H2 (already in `pom.xml`) covering double-booking and break-time rules.
- Admin login is HTTP Basic. Use HTTPS in production (for example, behind Nginx or Caddy).
- No login rate limiting yet.
- Payments are not taken online. Final payment is at the car wash.
- Bookings are created as **Pending**. An admin confirms them after the customer sends the WhatsApp message.
