# 🚀 Deployment Guide: Deploy CivicFix to Vercel + Supabase / Firebase (Free Tier)

This guide shows how you can deploy **CivicFix** online with **zero cost** using **Vercel** (Frontend) and **Supabase / Firebase** (Database & Storage).

---

## ⚡ Option 1: Vercel (Frontend) + Supabase (Free Database & Storage) [RECOMMENDED]

Supabase provides a **free PostgreSQL database, real-time subscriptions, and media storage** with generous free limits.

### Step 1: Create a Free Supabase Project
1. Go to [supabase.com](https://supabase.com) and sign in.
2. Click **New Project** and name it `civicfix-db`.
3. In the **SQL Editor**, run this schema:
   ```sql
   create table issues (
     id uuid primary key default gen_random_uuid(),
     type text not null,
     description text,
     lat float8 not null,
     lng float8 not null,
     photo_url text,
     aadhaar_last4 text,
     status text default 'pending',
     created_at timestamp with time zone default now()
   );

   -- Enable real-time updates for live maps
   alter publication supabase_realtime add table issues;
   ```
4. Create a public Storage Bucket named `issue-photos` for camera photo uploads.

### Step 2: Connect Frontend to Supabase directly (Serverless)
Include the Supabase CDN script in `index.html` & `dashboard.html`:
```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
```
Initialize Supabase with your project URL & Anon Key:
```javascript
const supabase = supabase.createClient('https://xyz.supabase.co', 'YOUR_ANON_KEY');

// Real-time live synchronization on Supabase:
supabase
  .channel('public:issues')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'issues' }, (payload) => {
    refreshMap();
    refreshList();
  })
  .subscribe();
```

### Step 3: Deploy Frontend on Vercel
1. Install Vercel CLI or connect via GitHub:
   ```bash
   npm i -g vercel
   vercel
   ```
2. Set the root directory to `civic-issue-reporter`.
3. Vercel automatically deploys your static frontend with global CDN and SSL.

---

## 🔥 Option 2: Vercel + Firebase (Firestore + Firebase Storage)

### Step 1: Create Firebase Project
1. Go to [console.firebase.google.com](https://console.firebase.google.com).
2. Enable **Firestore Database** and **Firebase Storage**.
3. In your JavaScript files, import Firebase SDK:
   ```html
   <script src="https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js"></script>
   <script src="https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore-compat.js"></script>
   <script src="https://www.gstatic.com/firebasejs/10.8.0/firebase-storage-compat.js"></script>
   ```

### Step 2: Real-Time Listening in Firebase
```javascript
db.collection("issues").onSnapshot((snapshot) => {
  const issues = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  renderIssues(issues);
});
```

---

## 📦 Current Hackathon Architecture (Ready Out of the Box)
Your current codebase has **multi-tier fallback**:
1. **Local Node + Express Server** (`http://localhost:5000`) for demoing live API with multer storage.
2. **Instant Cross-Tab Storage Sync** so both the Citizen portal and Govt dashboard communicate in real time across browser tabs even before cloud deployment.
