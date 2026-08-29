# CivicFix — Civic Issue Reporting & Resolution System

A full-stack, hackathon-ready civic tech platform connecting citizens with local government for transparent infrastructure reporting and real-time issue resolution.

---

## 1. Quick Start: Run the Backend API

1. Open PowerShell or Command Prompt in the project folder:
   ```bash
   cd civic-issue-reporter\backend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Start the Express server:
   ```bash
   npm start
   ```
4. The server runs at `http://localhost:5000` (seeded with sample civic issues automatically).

---

## 2. Launch the Web Portals

You do not need any build step or bundler:

### Option A: Double-Click / Direct Open
- **Citizen Portal**: Open `civic-issue-reporter/citizen-portal/index.html` in any browser.
- **Government Portal**: Open `civic-issue-reporter/govt-portal/login.html` in any browser.

### Option B: VS Code Live Server (Recommended)
1. Open the `civic-issue-reporter` folder in VS Code.
2. Right click `citizen-portal/index.html` or `govt-portal/login.html` and click **"Open with Live Server"**.

---

## 3. Demo Credentials (Govt Dashboard)

- **Username**: `admin`
- **Password**: `admin123`

---

## 4. Key Demo Flows to Showcase Judges

1. **Aadhaar Identity Gate (Demo)**: Click *"Report an Issue"*, enter a 12-digit demo Aadhaar, submit any 6-digit OTP to simulate eKYC verification and spam prevention.
2. **Citizen Report with Photo & GPS**: Pick an issue category (🕳️ Pothole, 🗑️ Garbage, 💡 Streetlight), write a note, take/upload a photo, and capture GPS coordinates.
3. **Live Public Map**: Submissions immediately show up as interactive colored pins (Red = Pending, Orange = In Progress, Green = Resolved) with thumbnail previews.
4. **Govt Resolution Flow**: Log in to the official dashboard, filter issues, inspect reported items, and change the status dropdown to update the database in real-time across both portals.

---

## 5. Note on Aadhaar Verification

Aadhaar verification in this prototype is a **frontend simulated flow for hackathon demonstration**. In a live production deployment, it hooks into UIDAI eKYC / DigiLocker APIs to ensure genuine citizen submissions without storing sensitive identifiers.
