# Installation Guide

Here's how to get the Tableau Embedding Showcase running locally on Windows or Mac. Great for demos and testing Connected Apps.

## What's covered

- [Prerequisites](#prerequisites)
- [Clone the Repository](#clone-the-repository)
- [Set Up Tableau Connected Apps](#set-up-tableau-connected-apps)
- [Configure Environment Variables](#configure-environment-variables)
- [Install Docker](#install-docker)
- [Run the Application](#run-the-application)
- [Access Your Dashboard](#access-your-dashboard)
- [Troubleshooting](#troubleshooting)
- [Customisation](#customisation)

---

## Prerequisites

You'll need:

- A Tableau Cloud site with admin access
- A published dashboard you want to embed
- Docker Desktop installed
- Basic command line knowledge
- Git

**Windows users:** Don't clone this into cloud storage folders (Google Drive, OneDrive, etc.). Use a local path like `C:\Users\YourName\Documents\` instead.

---

## Clone the Repository

### On Windows (Command Prompt or PowerShell):

```cmd
git clone https://github.com/til-jmac/tableau-embedding-starter.git
cd tableau-embedding-starter
```

### On Mac (Terminal):

```bash
git clone https://github.com/til-jmac/tableau-embedding-starter.git
cd tableau-embedding-starter
```

### Check Your Setup (Optional)

You can run a verification script to check if everything's ready:

**Windows:** `verify-setup.bat`
**Mac:** `./verify-setup.sh`

This checks for required files and Docker installation.

---

## Set Up Tableau Connected Apps

### Create a Connected App in Tableau Cloud

1. Log into your Tableau Cloud site as an admin
2. Go to Settings → Connected Apps
3. Click "Create Connected App"
4. Fill in the details:
   - Connected App Name: `Embedding Demo` (or whatever you prefer)
   - Application Type: `Direct Trust`
   - Domain Allowlist: `http://localhost:8088`
5. Click **Generate New Secret** to create the secret values
6. **Enable the Connected App** - find it in the list and make sure the "Enabled" toggle is on

### Save Your Credentials

After creating the Connected App, you'll get:

- Client ID (looks like `abc123def-456g-789h-012i-345jklmnopqr`)
- Secret ID (looks like `a1b2c3d4-e5f6-7890-abcd-ef1234567890`)
- Secret Value (looks like `ABCDEFabcdef1234567890+/=`)

Write these down - you'll need them in the next step.

---

## Configure Environment Variables

### Set Up Auth Server Environment

1. Go to the auth-server directory:
   ```bash
   cd auth-server
   ```

2. Copy the example environment file:
   **Windows:** `copy .env.example .env`
   **Mac:** `cp .env.example .env`

3. Edit the `.env` file with your credentials:
   ```env
   TABLEAU_CLIENT_ID=your_actual_client_id_here
   TABLEAU_CLIENT_SECRET_VALUE=your_actual_secret_value_here
   TABLEAU_CLIENT_SECRET_ID=your_actual_secret_id_here
   TABLEAU_USERNAME=your.email@company.com
   TABLEAU_API_HOST=https://YOUR_TABLEAU_POD.online.tableau.com
   PORT=3000
   ```

   **TABLEAU_API_HOST** is required for the preview image proxy feature. Use your actual Tableau Cloud pod URL (e.g., `https://10ax.online.tableau.com`) or Tableau Server base URL.

### Configure Frontend URLs

1. Go back to the root directory: `cd ..`

2. Copy the config template:
   **Windows:** `copy frontend\config.example.js frontend\config.js`
   **Mac:** `cp frontend/config.example.js frontend/config.js`

3. Edit the new config file and replace the placeholder values:

   ```javascript
   // Replace YOUR_TABLEAU_POD with your actual Tableau Cloud pod name
   export const EMBED_API_URL =
     "https://YOUR_TABLEAU_POD.online.tableau.com/javascripts/api/tableau.embedding.3.latest.min.js";

   // Keep as localhost:3000 for local development (points to auth-server)
   export const TOKEN_URL = "http://localhost:3000/get-tableau-token";

   // Replace with your actual dashboard URL
   export const VIZ_SRC =
     "https://YOUR_TABLEAU_POD.online.tableau.com/t/YOUR_SITE_NAME/views/YOUR_WORKBOOK/YOUR_VIEW";
   ```

   Here's how to configure each setting:

   **Find your Tableau pod name:** Look at your Tableau Cloud URL - if it's `https://10ax.online.tableau.com/...`, then `10ax` is your pod name.

   **EMBED_API_URL:** Replace `YOUR_TABLEAU_POD` with your pod name

   **VIZ_SRC:** This is important - you need to convert your browser URL to embedding format:
   - Browser URL: `https://10ax.online.tableau.com/#/site/mysite/views/Sales/Dashboard1`
   - Embedding URL: `https://10ax.online.tableau.com/t/mysite/views/Sales/Dashboard1`
   - Change `#/site/` to `/t/` in the URL

   **TOKEN_URL:** Keep as `http://localhost:3000/get-tableau-token` for local development

#### Optional: Enable Preview Image Feature

You can configure the app to show a static preview image first, then load the interactive dashboard only when users click on it. This helps reduce costs by avoiding unnecessary impressions.

Add these optional settings to your `frontend/config.js`:

```javascript
// Optional preview image settings
export const PREVIEW_IMAGE_SRC = ""; // Leave empty to use server proxy
export const CLICK_TO_ACTIVATE = true; // Only load interactive viz on click
export const LAZY_LOAD_PREVIEW = true; // Only fetch preview when visible
```

How it works:
- With `PREVIEW_IMAGE_SRC` empty, the app automatically uses the built-in `/preview-image` proxy
- The proxy authenticates with your existing Connected Apps credentials and fetches a high-resolution PNG
- Users see the preview first, and the interactive dashboard loads only when they click

---

## Install Docker

**Windows:**
1. Download Docker Desktop from [docker.com](https://www.docker.com/products/docker-desktop/)
2. Run the installer
3. Start Docker Desktop from the Start menu
4. Check it works: open Command Prompt and run `docker --version`

**Mac:**
1. Download Docker Desktop from [docker.com](https://www.docker.com/products/docker-desktop/)
2. Drag Docker to Applications folder
3. Launch Docker from Applications
4. Check it works: open Terminal and run `docker --version`

You might need to restart your computer after installation.

---

## Run the Application

### Start Docker Services

1. Navigate to the docker directory:
   ```bash
   cd docker
   ```
   Docker will automatically use the `.env` file from the `auth-server` directory.

2. Start the application:
   **Mac/Linux:** `docker-compose up`
   **Windows (if you have issues):** `docker-compose -f docker-compose.windows.yml up`

   **Windows users:** You may get a firewall popup asking to allow Docker - click "Allow access"

   You should see:
   - Docker downloading images (first time only)
   - `auth-server` installing packages
   - `nginx` starting up
   - `Server running on port 3000`

   **Windows troubleshooting:** If you get `package.json not found` errors:
   - Make sure Docker Desktop can access your drive (Settings → File Sharing)
   - Try running as Administrator
   - Use the Windows compose file

### Check Services Are Running

Docker-compose will show basic startup status. You should see both services start:

```
[+] Running 2/2
 ✔ Container docker-auth-server-1  Started
 ✔ Container docker-nginx-1        Started
```

To see detailed logs and confirm everything is working:
```bash
docker-compose logs
```

This will show the actual server output including:
```
auth-server_1  | Server starting with Tableau Client ID: abc123def...
auth-server_1  | Server running on port 3000
```

---

## Access Your Dashboard

1. Open your browser and go to: `http://localhost:8088`

2. You should see:
   - The webpage loads with your banner
   - A loading spinner
   - Your Tableau dashboard embeds

If the page loads, the spinner shows up briefly, and your dashboard appears and works, you're all set!

---

## Troubleshooting

### Common Issues:

#### "Failed to load dashboard" Error

Usually an auth or config issue. Try these:

1. **Most common:** Make sure `http://localhost:8088` is in your Connected App's domain allowlist
2. Double-check your `.env` file credentials
3. Verify your `TABLEAU_USERNAME` is a real user on your site
4. Make sure your dashboard URL uses embedding format (`/t/` not `#/site/`)

#### "Connection refused" or "Can't reach server"

Auth server isn't running. Check:
1. Docker is running: `docker ps`
2. Auth-server logs: `docker-compose logs auth-server`
3. Port 3000 isn't blocked

#### "package.json not found" (Windows)

Docker volume mounting issues. Try:

1. **Don't use cloud storage folders!** Clone to a local path like `C:\Users\YourName\Documents\` instead of Google Drive/OneDrive/etc.

2. Use the Windows compose file:
   ```cmd
   docker-compose -f docker-compose.windows.yml up
   ```

3. Enable drive sharing:
   - Docker Desktop → Settings → File Sharing
   - Make sure C: is shared and restart Docker

4. Run as Administrator

5. Set environment variable: `set COMPOSE_CONVERT_WINDOWS_PATHS=1`

#### "Cannot GET /" or "404 Not Found" on localhost:8088

Frontend files aren't mounted properly. Try:

1. **Most common:** Check if you created `frontend/config.js`
   ```bash
   # Check if it exists
   ls frontend/config.js
   # If missing, create from template
   cp frontend/config.example.js frontend/config.js
   ```

2. **Windows:** Use the Windows compose file:
   ```cmd
   docker-compose down
   docker-compose -f docker-compose.windows.yml up
   ```

3. Check nginx logs: `docker-compose logs nginx`

4. Make sure you're in the right directory (should see auth-server, docker, frontend folders)

5. Try a fresh restart:
   ```bash
   docker-compose down
   docker-compose up --build
   ```

#### "Visualisation not found" Error

URL format issue. Check:

1. **Most common:** Make sure you're using embedding format:
   - Wrong: `https://site.online.tableau.com/#/site/mysite/views/Dashboard/View`
   - Right: `https://site.online.tableau.com/t/mysite/views/Dashboard/View`
   - Change `#/site/` to `/t/` in your VIZ_SRC URL

2. Replace all placeholder values in `frontend/config.js`
3. Make sure the dashboard is published
4. Test the URL in your browser first
5. Run the verify script to check for leftover placeholders

### Getting Logs

```bash
# All logs
docker-compose logs

# Specific service
docker-compose logs auth-server

# Real-time
docker-compose logs -f
```

### Fresh Start

If things get messy:
```bash
docker-compose down --volumes
docker-compose up --build
```

---

## Customisation

### Change the Dashboard

1. Update `VIZ_SRC` in `frontend/config.js` with your new dashboard URL
2. Restart: `docker-compose restart`

### Modify Styling

Edit `frontend/styles.css` - changes show up immediately.

### Add More Dashboards

1. Copy the embedding pattern from `frontend/app.js`
2. Add container divs to `frontend/index.html`
3. Update the initialisation function

### Share Your Setup

The `config.js` file is git-ignored so you won't commit your URLs by accident. To share with your team:

1. Update the example file with generic examples
2. Commit and push
3. Team members copy and customise their own config

### Deploy to Production (Optional)

The GitHub Actions workflow can deploy to AWS S3, but you'll need:

1. AWS infrastructure setup (S3 static hosting, Lambda for auth-server)
2. GitHub secrets configured (AWS credentials, bucket name)
3. Connected App domain allowlist updated for production
4. `TOKEN_URL` changed to production auth server
5. HTTPS certificates for production

If you're just doing local demos, skip this.

---

## Need Help?

- [Tableau Connected Apps docs](https://help.tableau.com/current/online/en-us/connected_apps.htm)
- [Tableau Embedding API v3 docs](https://help.tableau.com/current/api/embedding_api/en-us/index.html)
- [Docker docs](https://docs.docker.com/)

For issues with this project, check the [README.md](README.md) or file an issue.
