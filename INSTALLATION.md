# Installation Guide

This guide provides step-by-step instructions for deploying the Tableau Embedding Showcase locally on Windows or Mac. Perfect for demos and testing Connected Apps integration.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Step 1: Clone the Repository](#step-1-clone-the-repository)
- [Step 2: Set Up Tableau Connected Apps](#step-2-set-up-tableau-connected-apps)
- [Step 3: Configure Environment Variables](#step-3-configure-environment-variables)
- [Step 4: Install Docker](#step-4-install-docker)
- [Step 5: Run the Application](#step-5-run-the-application)
- [Step 6: Access Your Dashboard](#step-6-access-your-dashboard)
- [Troubleshooting](#troubleshooting)
- [Customization](#customization)

---

## Prerequisites

Before starting, ensure you have:

- A Tableau Cloud site with admin access
- A published dashboard/view you want to embed
- Docker Desktop installed (handles Node.js automatically)
- Basic familiarity with command line/terminal
- Git installed on your machine

**⚠️ Important for Windows users:** Do NOT clone this repository into cloud storage folders (Google Drive, OneDrive, Dropbox, iCloud). Use a local path like `C:\Users\YourName\Documents\` instead.

---

## Step 1: Clone the Repository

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

### 1.1 Verify Your Setup (Optional)

Run the verification script to check if everything is ready:

**On Windows:**

```cmd
verify-setup.bat
```

**On Mac:**

```bash
./verify-setup.sh
```

This will check for required files, Docker installation, and configuration status.

---

## Step 2: Set Up Tableau Connected Apps

### 2.1 Create a Connected App in Tableau Cloud

1. **Log into your Tableau Cloud site** as an admin
2. **Navigate to Settings** → **Connected Apps**
3. **Click "Create Connected App"**
4. **Fill in the details:**
   - **Connected App Name:** `Embedding Demo` (or your preferred name)
   - **Application Type:** `Direct Trust`
   - **Domain Allowlist:** `http://localhost:8088` (for local development)

### 2.2 Note Down Your Credentials

After creating the Connected App, you'll see:

- **Client ID** (e.g., `abc123def-456g-789h-012i-345jklmnopqr`)
- **Secret ID** (e.g., `a1b2c3d4-e5f6-7890-abcd-ef1234567890`)
- **Secret Value** (e.g., `ABCDEFabcdef1234567890+/=`)

---

## Step 3: Configure Environment Variables

### 3.1 Set Up Auth Server Environment

1. **Navigate to the auth-server directory:**

   ```bash
   cd auth-server
   ```

2. **Create your environment file:**

   **On Windows:**

   ```cmd
   copy .env.example .env
   ```

   **On Mac:**

   ```bash
   cp .env.example .env
   ```

3. **Edit the `.env` file** with your values:

   ```bash
   # Use any text editor (Notepad on Windows, TextEdit on Mac, or VS Code)
   notepad .env        # Windows
   open -t .env        # Mac
   code .env           # VS Code
   ```

4. **Replace the placeholder values:**
   ```env
   TABLEAU_CLIENT_ID=your_actual_client_id_here
   TABLEAU_CLIENT_SECRET_VALUE=your_actual_secret_value_here
   TABLEAU_CLIENT_SECRET_ID=your_actual_secret_id_here
   TABLEAU_USERNAME=your.email@company.com
   PORT=3000
   ```

### 3.2 Configure Frontend URLs

1. **Go back to the root directory:**

   ```bash
   cd ..
   ```

2. **Create and configure `frontend/config.js`** from the template:

   **a. Copy the template file:**

   **On Windows:**

   ```cmd
   copy frontend\config.example.js frontend\config.js
   ```

   **On Mac:**

   ```bash
   cp frontend/config.example.js frontend/config.js
   ```

   **b. Edit the new config file:**

   ```bash
   # Use any text editor (Notepad on Windows, TextEdit on Mac, or VS Code)
   notepad frontend\config.js        # Windows
   open -t frontend/config.js        # Mac
   code frontend/config.js           # VS Code
   ```

   **c. Replace the placeholder values:**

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

   **Step-by-step configuration:**

   **a. Find your Tableau pod name:**

   - Look at your Tableau Cloud URL when logged in
   - If your URL is `https://10ax.online.tableau.com/...`, then `10ax` is your pod name

   **b. Configure EMBED_API_URL:**

   - Replace `YOUR_TABLEAU_POD` with your pod name
   - Example: `https://YOUR_TABLEAU_POD.online.tableau.com/javascripts/api/tableau.embedding.3.latest.min.js`

   **c. Configure VIZ_SRC:**

   - Open your dashboard in Tableau Cloud
   - **CRITICAL:** Convert the browser URL to embedding format:
     - ❌ Browser URL: `https://10ax.online.tableau.com/#/site/mysite/views/Sales/Dashboard1`
     - ✅ Embedding URL: `https://10ax.online.tableau.com/t/mysite/views/Sales/Dashboard1`
     - **Change `#/site/` to `/t/`** in the URL
   - Remove any `?` parameters from the end
   - Use the embedding format URL as your VIZ_SRC value

   **d. TOKEN_URL:**

   - Keep as `http://localhost:3000/get-tableau-token` for local development

---

## Step 4: Install Docker

### On Windows:

1. **Download Docker Desktop** from [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop/)
2. **Run the installer** and follow the setup wizard
3. **Start Docker Desktop** from the Start menu
4. **Verify installation** in Command Prompt:
   ```cmd
   docker --version
   docker-compose --version
   ```

### On Mac:

1. **Download Docker Desktop** from [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop/)
2. **Drag Docker to Applications** folder
3. **Launch Docker** from Applications
4. **Verify installation** in Terminal:
   ```bash
   docker --version
   docker-compose --version
   ```

**Note:** You may need to restart your computer after installation.

---

## Step 5: Run the Application

### 5.1 Start Docker Services

1. **Navigate to the docker directory:**

   ```bash
   cd docker
   ```

   **Note:** Docker will automatically use the `.env` file from the `auth-server` directory - no need to copy or create additional environment files.

2. **Start the application:**

   **On Mac/Linux:**

   ```bash
   docker-compose up
   ```

   **On Windows (if you encounter volume mounting issues):**

   ```cmd
   docker-compose -f docker-compose.windows.yml up
   ```

   **What you should see:**

   - Docker downloading images (first time only)
   - `auth-server` installing npm packages
   - `nginx` starting up
   - Messages like `Server running on port 3000`

   **Windows Users:** If you see `package.json not found` errors, ensure:

   - Docker Desktop has access to your drive (Settings → Resources → File Sharing)
   - Run Command Prompt or PowerShell as Administrator
   - Use the Windows-specific compose file: `docker-compose -f docker-compose.windows.yml up`

### 5.2 Verify Services Are Running

You should see output similar to:

```
auth-server_1  | Server starting with Tableau Client ID: abc123def...
auth-server_1  | Server running on port 3000
nginx_1        | /docker-entrypoint.sh: Configuration complete; ready for start up
```

---

## Step 6: Access Your Dashboard

1. **Open your browser** and go to: `http://localhost:8088`

2. **What you should see:**
   - The webpage loads with your banner
   - A loading spinner appears
   - Your Tableau dashboard embeds successfully

### Success Indicators:

- ✅ Page loads without errors
- ✅ Loading spinner appears briefly
- ✅ Tableau dashboard displays
- ✅ You can interact with the dashboard

---

## Troubleshooting

### Common Issues:

#### 🔴 "Failed to load dashboard" Error

**Cause:** Authentication or configuration issue
**Solutions:**

1. **Check Connected App domain allowlist** - Most common issue! Ensure `http://localhost:8088` is added to your Connected App's domain allowlist in Tableau Cloud
2. Check your `.env` file has correct Connected App credentials (remove quotes except around the secret value)
3. Verify your `TABLEAU_USERNAME` matches a user on your Tableau site
4. Ensure dashboard URL uses embedding format (`/t/` not `#/site/`)

#### 🔴 "Connection refused" or "Can't reach server"

**Cause:** Auth server not running
**Solutions:**

1. Verify Docker is running: `docker ps`
2. Check auth-server logs: `docker-compose logs auth-server`
3. Ensure port 3000 isn't blocked by firewall

#### 🔴 "package.json not found" (Windows)

**Cause:** Docker volume mounting issues on Windows
**Solutions:**

1. **⚠️ CRITICAL: Avoid cloud storage paths!**

   - **DO NOT** clone the repository into Google Drive, OneDrive, Dropbox, or iCloud folders
   - **SOLUTION:** Clone to a local path like `C:\Users\YourName\Documents\tableau-embedding-starter`
   - Cloud storage sync interferes with Docker volume mounting

2. **Use Windows-specific compose file:**
   ```cmd
   docker-compose -f docker-compose.windows.yml up
   ```
3. **Enable drive sharing in Docker Desktop:**
   - Open Docker Desktop → Settings → Resources → File Sharing
   - Ensure your drive (C:) is shared
   - Click "Apply & Restart"
4. **Run as Administrator:**
   - Right-click Command Prompt or PowerShell
   - Select "Run as administrator"
5. **Check Docker path conversion:**
   - Set environment variable: `set COMPOSE_CONVERT_WINDOWS_PATHS=1`

#### 🔴 "Cannot GET /" or "404 Not Found" on localhost:8088

**Cause:** Frontend files not properly mounted in nginx container
**Solutions:**

1. **Check if you created `frontend/config.js`** - Most common cause!

   ```bash
   # Navigate to project root first
   cd path/to/tableau-embedding-starter

   # Check if config.js exists
   dir frontend\config.js        # Windows
   ls frontend/config.js         # Mac

   # If missing, create it from template
   copy frontend\config.example.js frontend\config.js    # Windows
   cp frontend/config.example.js frontend/config.js      # Mac
   ```

2. **For Windows users, use Windows-specific compose file:**

   ```cmd
   docker-compose down
   docker-compose -f docker-compose.windows.yml up
   ```

3. **Check nginx container logs for detailed diagnostics:**

   ```bash
   docker-compose logs nginx
   ```

   Look for "index.html found!" or "ERROR: index.html not found"

4. **Verify Docker drive access (Windows):**

   - Open Docker Desktop → Settings → Resources → File Sharing
   - Ensure your drive (C:) is shared and restart Docker

5. **Ensure you're in the correct directory:**

   ```bash
   # You should see these folders: auth-server, docker, frontend
   dir     # Windows
   ls      # Mac
   ```

6. **Fresh restart:**
   ```bash
   docker-compose down
   docker-compose up --build
   ```

#### 🔴 "Visualization not found" Error

**Cause:** Incorrect dashboard URL format or placeholder values still present
**Solutions:**

1. **Check URL format** - Most common issue! Ensure you're using embedding format:
   - ❌ Browser format: `https://site.online.tableau.com/#/site/mysite/views/Dashboard/View`
   - ✅ Embedding format: `https://site.online.tableau.com/t/mysite/views/Dashboard/View`
   - **Change `#/site/` to `/t/`** in your VIZ_SRC URL
2. Check that you've replaced all placeholder values in `frontend/config.js`:
   - `YOUR_TABLEAU_SITE` → your actual site name
   - `YOUR_SITE_NAME` → your site name in the URL path
   - `YOUR_WORKBOOK` → your workbook name
   - `YOUR_VIEW` → your dashboard/view name
3. Ensure the dashboard is published and accessible
4. Verify the URL works by testing the embedding format URL in browser
5. Run `./verify-setup.sh` to check for remaining placeholders

### Getting Detailed Logs:

```bash
# View all logs
docker-compose logs

# View specific service logs
docker-compose logs auth-server
docker-compose logs nginx

# Follow logs in real-time
docker-compose logs -f
```

### Fresh Start:

If things get messy, reset everything:

```bash
# Stop all services
docker-compose down

# Remove containers and start fresh
docker-compose down --volumes
docker-compose up --build
```

---

## Customization

### Change the Dashboard:

1. Update `VIZ_SRC` in `frontend/config.js` with your new dashboard URL
2. Restart: `docker-compose restart`

### Modify Styling:

1. Edit `frontend/styles.css` for appearance changes
2. Changes reflect immediately (no restart needed)

### Add More Dashboards:

1. Copy the embedding code pattern from `frontend/app.js`
2. Create additional container divs in `frontend/index.html`
3. Modify the initialization function

### Share Your Configuration:

Your `frontend/config.js` is git-ignored, so it won't be accidentally committed. To share your setup:

1. Update `frontend/config.example.js` with generic examples
2. Commit and push the example file
3. Team members copy and customize their own `config.js`

### Deploy to Production (Optional):

The included GitHub Actions workflow can deploy to AWS S3, but requires additional setup:

1. **Set up AWS infrastructure** (S3 static hosting, Lambda for auth-server, etc.)
2. **Configure GitHub secrets** (AWS credentials and bucket name)
3. **Update Connected App domain allowlist** with your production URL
4. **Change `TOKEN_URL`** in `frontend/config.js` to your production auth server URL
5. **Use HTTPS certificates** for production domains

**For local demos only, you can skip production deployment entirely.**

---

## Need Help?

- **Tableau Connected Apps Documentation:** [help.tableau.com](https://help.tableau.com/current/online/en-us/connected_apps.htm)
- **Tableau Embedding API v3:** [help.tableau.com](https://help.tableau.com/current/api/embedding_api/en-us/index.html)
- **Docker Documentation:** [docs.docker.com](https://docs.docker.com/)

For project-specific issues, check the main [README.md](README.md) or create an issue in the repository.
