# DEV-STORM-HACKTHON-2026

# Project Setup Guide

## 1. Run the Backend

1. Open a terminal in the project root.
2. Go to the backend folder:
   ```
   cd backend
   ```
3. Install dependencies:
   ```
   npm install
   ```
4. Start the server:
   ```
   npm start
   ```
5. Backend will run at: `http://localhost:5000`

## 2. Open the Frontend Portals

You can open either portal in two ways:

**Option A: Just open the file**
- Double-click `citizen-portal/index.html` or `govt-dashboard/index.html` to open it in your browser.

**Option B: Use VS Code Live Server (recommended)**
1. Open the project folder in VS Code.
2. Install the "Live Server" extension if you don't have it.
3. Right-click on `index.html` (citizen or govt) and select **"Open with Live Server"**.

> Make sure the backend is running first, or the portals won't be able to fetch data.

## 3. Government Dashboard Login (Demo)

Use these credentials to log in to the govt dashboard:

- **Username:** `admin`
- **Password:** `admin123`

## 4. Note on Aadhaar Verification

Aadhaar verification in this demo is **simulated on the frontend only**. No real Aadhaar data or government API is used — it's for demo purposes only.
