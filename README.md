# Tableau Embedding Starter

A starter template for embedding Tableau dashboards using the Embedding API v3 and Connected Apps authentication. Good for demos, proof of concepts, and getting your team up to speed.

## Quick Start

Want to get this running locally? Check out the [Installation Guide](INSTALLATION.md) - it walks through the setup for Windows and Mac.

## Contents

- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Project Structure](#project-structure)
- [Configuration](#configuration)
- [Local Development](#local-development)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

## Overview

This repo has a few main parts:

- **frontend/**: Static site files that embed a Tableau dashboard
- **auth-server/**: Node.js server that handles JWT tokens for Connected Apps
- **docker/**: Docker setup to run everything locally
- **.github/workflows/**: GitHub Actions for AWS deployment (if you need it)

## Prerequisites

- Docker & Docker Compose
- Tableau Cloud site with admin access
- AWS credentials (only if you want to deploy to production)

## Project Structure

```text
├── README.md
├── INSTALLATION.md         # Step-by-step setup guide
├── verify-setup.sh         # Setup verification (Mac/Linux)
├── verify-setup.bat        # Setup verification (Windows)
├── frontend/               # Frontend application
│   ├── index.html         # Main static page
│   ├── styles.css         # Page styles
│   ├── app.js             # Tableau embed logic
│   ├── config.example.js  # Frontend configuration template
│   └── assets/            # Static assets (images)
│       └── banner.webp
├── auth-server/            # JWT auth server for Tableau Connected Apps
│   ├── package.json
│   ├── server.js
│   └── .env.example
├── docker/                 # Docker Compose files
│   ├── docker-compose.yml
│   └── nginx.conf
└── .github/workflows/      # CI/CD workflows
    └── deploy.yaml
```

## Configuration

Create a `.env` file in the `auth-server/` directory (see `.env.example`):

```text
TABLEAU_CLIENT_ID=your_connected_app_client_id
TABLEAU_CLIENT_SECRET_VALUE=your_connected_app_secret_value
TABLEAU_CLIENT_SECRET_ID=your_connected_app_key_id
TABLEAU_USERNAME=your_tableau_user_email
TABLEAU_API_HOST=https://YOUR_TABLEAU_POD.online.tableau.com
# Optional if you use a custom domain for viz URLs
TABLEAU_VIZ_HOST=https://your.custom.viz.host
```

Create `frontend/config.js` from the template:

```bash
# Copy the example file
cp frontend/config.example.js frontend/config.js

# Edit with your values
nano frontend/config.js  # or use your preferred editor
```

Configure your `frontend/config.js` with your Tableau site details:

```js
// frontend/config.js

// Replace YOUR_TABLEAU_POD with your actual Tableau Cloud pod name
export const EMBED_API_URL =
  "https://YOUR_TABLEAU_POD.online.tableau.com/javascripts/api/tableau.embedding.3.latest.min.js";

// Keep as localhost:3000 for local development
export const TOKEN_URL = "http://localhost:3000/get-tableau-token";

// Replace with your actual dashboard URL
export const VIZ_SRC =
  "https://YOUR_TABLEAU_POD.online.tableau.com/t/YOUR_SITE_NAME/views/YOUR_WORKBOOK/YOUR_VIEW";
```

Here's what you need to change:

1. **EMBED_API_URL**: Replace `YOUR_TABLEAU_POD` with your pod name
2. **TOKEN_URL**: Leave as `localhost:3000` for local dev
3. **VIZ_SRC**: Use your actual dashboard URL

The `config.js` file is git-ignored so you won't accidentally commit your URLs.

### Preview Image Feature (Optional)

The app supports an optional preview image feature that can help reduce costs by showing a static image first, then loading the interactive dashboard only when users click to activate it.

```js
// Optional settings in frontend/config.js
export const PREVIEW_IMAGE_SRC = ""; // Static image URL, or empty to use server proxy
export const CLICK_TO_ACTIVATE = true; // Only load interactive viz on user click
export const LAZY_LOAD_PREVIEW = true; // Only fetch preview when visible in viewport
```

#### How it works:
1. **Page load**: Shows a PNG preview image instead of the interactive dashboard
2. **User interaction**: Interactive dashboard loads only after user clicks the preview
3. **Cost control**: Avoids Tableau impressions until user shows intent

#### Preview image options:

**Option 1: Static hosted image**
Set `PREVIEW_IMAGE_SRC` to a URL of a pre-generated PNG/JPEG hosted on your CDN or file server.

**Option 2: Server-side proxy (automatic)**
Leave `PREVIEW_IMAGE_SRC` empty to use the built-in `/preview-image` proxy. The auth server will:
- Authenticate with Tableau using the same Connected Apps credentials
- Fetch a high-resolution PNG of your dashboard via REST API
- Stream the image to the frontend with caching headers

The proxy automatically handles private dashboards and uses the same authentication flow as your embedding setup. No additional configuration needed beyond the existing `TABLEAU_API_HOST` setting.

## Local Development

### If you're new to this

Check out the [Installation Guide](INSTALLATION.md) for detailed instructions.

### If you know what you're doing

1. Clone repo and set up `.env` file in `auth-server/`
2. Create `frontend/config.js` from the example file
3. Install Docker and run:
   ```bash
   cd docker
   docker-compose up
   ```
4. Open `http://localhost:8088`

Tip: Run the verify script first to catch any setup issues.

## Troubleshooting

Common issues and solutions:

### Dashboard Won't Load

- Check Connected App credentials in `.env`
- **Ensure your Connected App is enabled** in Tableau Cloud settings
- Make sure domain allowlist includes `http://localhost:8088`
- Verify `frontend/config.js` exists and has the right URLs
- Double-check your dashboard URL is accessible

### Server Errors

- Make sure Docker is running: `docker ps`
- Check logs: `docker-compose logs auth-server`
- Verify your environment variables

For more troubleshooting help, see the [Installation Guide](INSTALLATION.md#troubleshooting).

## Deployment (Optional)

### GitHub Actions → AWS S3

There's an optional GitHub Actions workflow for deploying to AWS S3. You might want this if you're sharing demos with clients or need to test from different networks.

If you're just doing local development, you can skip this part.

To enable AWS deployment, add these secrets to your GitHub repo:

- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_REGION`
- `AWS_BUCKET`

When you push to `main`, it'll sync your files to S3. Note that you'll need to set up S3 static hosting and probably Lambda for the auth server.

---

_Demo project for embedding Tableau dashboards with Connected Apps authentication._
