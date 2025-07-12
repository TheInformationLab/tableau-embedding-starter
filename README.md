# Tableau Embedding Starter

A production-ready starter template for embedding Tableau dashboards using Tableau's Embedding API v3 and Connected Apps authentication. Perfect for quick demos, POCs, and as a reference implementation for your team.

## 🚀 Quick Start

**Want to get this running locally in 10 minutes?**

👉 **[Follow the Step-by-Step Installation Guide](INSTALLATION.md)** 👈

The installation guide provides complete instructions for Windows and Mac, assuming you're starting from scratch.

## Table of Contents

- [Quick Start](#-quick-start)
- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Project Structure](#project-structure)
- [Configuration](#configuration)
- [Local Development](#local-development)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

## Overview

This repository contains:

- **frontend/**: A static site (`index.html`, `styles.css`, `app.js`, `config.js`, `assets/`) that embeds a Tableau dashboard from Tableau Cloud.
- **auth-server/**: An Express-based Node.js server that generates JWT tokens required by Tableau Connected Apps.
- **docker/**: A Docker Compose configuration to run the static site and auth-server locally.
- **.github/workflows/**: Optional GitHub Actions workflow for AWS S3 deployment (only needed for production hosting).

## Prerequisites

- Docker & Docker Compose (handles Node.js automatically)
- Tableau Cloud site with admin access
- AWS credentials with S3 access (optional, for production deployment)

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

**Configuration Guide:**

1. **EMBED_API_URL**: Replace `YOUR_TABLEAU_POD` with your Tableau Cloud pod name
2. **TOKEN_URL**: Keep as `localhost:3000` for local development (points to auth-server)
3. **VIZ_SRC**: Replace with your actual dashboard URL from Tableau Server/Cloud

**Note:** The `config.js` file is git-ignored to prevent accidentally committing your site URLs.

## Local Development

### Quick Method (Recommended)

👉 **[Follow the Installation Guide](INSTALLATION.md)** for detailed step-by-step instructions.

### Summary for Experienced Users

1. Clone repo and configure `.env` file in `auth-server/`
2. Create `frontend/config.js` from `config.example.js` and configure URLs
3. Install Docker and run:
   ```bash
   cd docker
   docker-compose up
   ```
4. Browse to `http://localhost:8088`

**💡 Tip:** Run `./verify-setup.sh` (Mac) or `verify-setup.bat` (Windows) to check your setup before starting.

## Troubleshooting

Common issues and solutions:

### Dashboard Won't Load

- ✅ Check Connected App credentials in `.env`
- ✅ Verify domain allowlist includes `http://localhost:8088`
- ✅ Ensure `frontend/config.js` exists and is configured (run `./verify-setup.sh` to check)
- ✅ Confirm dashboard URL is correct and accessible

### Server Errors

- ✅ Ensure Docker is running: `docker ps`
- ✅ Check logs: `docker-compose logs auth-server`
- ✅ Verify environment variables are set

**For detailed troubleshooting:** See the [Installation Guide](INSTALLATION.md#troubleshooting)

## Deployment (Optional)

### GitHub Actions → AWS S3

This repository includes an **optional** GitHub Actions workflow for production deployment to AWS S3. This is useful if you want to host your Tableau embedding demo on AWS for external access.

**When you might want this:**

- Sharing demos with clients or stakeholders
- Testing from different networks
- Production deployment to AWS infrastructure

**For local development only, you can ignore this section.**

To enable AWS deployment, set these repository secrets in GitHub:

- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_REGION`
- `AWS_BUCKET`

On pushes to `main`, the workflow will sync:

- `frontend/` → S3 bucket root (static website)
- `auth-server/` → S3 bucket `/auth-server` directory

**Note:** You'll need additional AWS setup (S3 static hosting, Lambda for auth-server, etc.) for a complete production deployment.

---

_Demo project for embedding Tableau dashboards with Connected Apps authentication._
