# Tableau Embedding Demo

A small demo project showing how to embed a Tableau dashboard in a static website using Tableau's Embedding API v3 and a minimal Node.js auth server to issue JWT tokens via Tableau Connected Apps.

## Table of Contents
- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Project Structure](#project-structure)
- [Configuration](#configuration)
- [Local Development](#local-development)
- [Deployment](#deployment)

## Overview

This repository contains:

- **frontend**: A static site (`index.html`, `styles.css`, `app.js`, `assets/`) that embeds a Tableau dashboard from Tableau Cloud.
- **auth-server**: An Express-based Node.js server (`auth-server/server.js`) that generates JWT tokens required by Tableau Connected Apps.
- **docker**: A Docker Compose configuration to run the static site and auth-server locally.
- **.github/workflows**: A GitHub Actions workflow to sync the site and auth-server to an AWS S3 bucket on pushes to `main`.

## Prerequisites

- Node.js (v14+)
- Docker & Docker Compose (for local development)
- AWS credentials with S3 access (for CI/CD deployment)

## Project Structure

```text
├── README.md
├── index.html         # Main static page
├── styles.css         # Page styles
├── app.js             # Tableau embed logic
├── config.js          # Frontend configuration (URLs)
├── assets/            # Static assets (images)
├── auth-server/       # JWT auth server for Tableau Connected Apps
│   ├── package.json
│   └── server.js
├── docker/            # Docker Compose files
│   ├── docker-compose.yml
│   └── nginx.conf
└── .github/workflows/ # CI/CD workflows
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

Customize `config.js` with your own values for the embed API URL, token endpoint, and viz source:
```js
// config.js
export const EMBED_API_URL = 'https://10ax.online.tableau.com/javascripts/api/tableau.embedding.3.latest.min.js';
export const TOKEN_URL = 'https://your-token-server/get-tableau-token';
export const VIZ_SRC = 'https://10ax.online.tableau.com/t/yoursite/views/YourWorkbook/YourView';
```

## Local Development

Start both the static site and auth-server via Docker Compose:

```bash
cd docker
docker-compose up
```

Then browse to `http://localhost:8088` to view the embedded Tableau dashboard.

## Deployment

On pushes to `main`, GitHub Actions syncs the static site and auth-server directory to an S3 bucket configured in repository secrets (`AWS_BUCKET`).

Make sure the following secrets are set in your repository settings:

- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_REGION`
- `AWS_BUCKET`

---

_Demo project for embedding Tableau dashboards with Connected Apps authentication._
