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
- **.github/workflows/**: A GitHub Actions workflow to sync the site and auth-server to an AWS S3 bucket on pushes to `main`.

## Prerequisites

- Node.js (v14+)
- Docker & Docker Compose (for local development)
- AWS credentials with S3 access (for CI/CD deployment)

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
│   ├── config.js          # Frontend configuration (URLs)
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

Customize `frontend/config.js` with your own values for the embed API URL, token endpoint, and viz source:
```js
// frontend/config.js
export const EMBED_API_URL = 'https://10ax.online.tableau.com/javascripts/api/tableau.embedding.3.latest.min.js';
export const TOKEN_URL = 'https://your-token-server/get-tableau-token';
export const VIZ_SRC = 'https://10ax.online.tableau.com/t/yoursite/views/YourWorkbook/YourView';
```

## Local Development

### Quick Method (Recommended)
👉 **[Follow the Installation Guide](INSTALLATION.md)** for detailed step-by-step instructions.

### Summary for Experienced Users
1. Clone repo and configure `.env` file in `auth-server/`
2. Update `config.js` with your Tableau site URLs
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
- ✅ Confirm dashboard URL in `config.js` is correct

### Server Errors
- ✅ Ensure Docker is running: `docker ps`
- ✅ Check logs: `docker-compose logs auth-server`
- ✅ Verify environment variables are set

**For detailed troubleshooting:** See the [Installation Guide](INSTALLATION.md#troubleshooting)

## Deployment

On pushes to `main`, GitHub Actions syncs the static site and auth-server directory to an S3 bucket configured in repository secrets (`AWS_BUCKET`).

Make sure the following secrets are set in your repository settings:

- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_REGION`
- `AWS_BUCKET`

---

_Demo project for embedding Tableau dashboards with Connected Apps authentication._
