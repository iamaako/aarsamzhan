
# 🚀 Deployment Guide (Free Hosting)

## Part 1: Backend (Hosting on Render)
1.  **Push to GitHub:** Upload `dashboard/backend` code to a GitHub repo.
2.  **Create Service:** Go to [render.com](https://render.com) -> New -> **Web Service**.
3.  **Connect Repo:** Select your GitHub repo.
4.  **Settings:**
    *   **Root Directory:** `dashboard/backend`
    *   **Build Command:** `pip install -r requirements.txt`
    *   **Start Command:** `gunicorn app:app` (If this fails, try `python -m gunicorn app:app`)
5.  **Deploy:** Click "Create Web Service".
6.  **Copy URL:** Once live, copy the URL (e.g., `https://uidai-backend.onrender.com`).

## Part 2: Frontend (Hosting on Vercel)
1.  **Push to GitHub:** Upload `dashboard/frontend` code to the same repo.
2.  **Create Project:** Go to [vercel.com](https://vercel.com) -> Add New -> **Project**.
3.  **Connect Repo:** Select your repo.
4.  **Settings:**
    *   **Root Directory:** `dashboard/frontend`
    *   **Environment Variables:** Add a new variable:
        *   Name: `NEXT_PUBLIC_API_URL`
        *   Value: `https://uidai-backend.onrender.com/api` (Use the URL from Part 1)
5.  **Deploy:** Click Deploy.

## Note on Free Hosting
Since we are using free tiers:
*   The Backend will **sleep** after 15 mins of inactivity. The first request might take 30-50 seconds to wake it up.
*   Uploaded data is stored in **temporary memory**. If the server restarts or sleeps, you will need to **upload the files again**. This is normal for free hosting.
