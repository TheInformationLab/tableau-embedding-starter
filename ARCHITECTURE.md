# Architecture Diagram: Tableau Embedding Showcase

```
                           ┌─────────────────┐
                           │      User       │
                           │   (Browser)     │
                           └─────────┬───────┘
                                     │
                              ① HTTP Request
                              GET localhost:8088
                                     │
                                     v
                           ┌─────────────────┐
                           │  nginx (Port    │
                           │     8088)       │
                           │                 │
                           │  Serves Static  │
                           │  Frontend Files │
                           └─────────┬───────┘
                                     │
                             ② Serves index.html,
                                app.js, styles.css
                                     │
                                     v
                           ┌─────────────────┐
                           │    Frontend     │
                           │   JavaScript    │
                           │    (app.js)     │
                           └─────────┬───────┘
                                     │
                             ③ POST Request
                         /get-tableau-token
                      (localhost:3000)
                                     │
                                     v
                           ┌─────────────────┐
                           │  Auth Server    │
                           │  (Node.js)      │
                           │   Port 3000     │
                           └─────────┬───────┘
                                     │
                             ④ Generates JWT
                            using Connected App
                              credentials
                                     │
                                     │   ┌──────────────┐
                                     └──→│ Environment  │
                                         │ Variables:   │
                                         │              │
                                         │ CLIENT_ID    │
                                         │ SECRET_VALUE │
                                         │ SECRET_ID    │
                                         │ USERNAME     │
                                         └──────────────┘
                                     │
                               ⑤ Returns JWT
                                     │
                                     v
                           ┌─────────────────┐
                           │    Frontend     │
                           │   JavaScript    │
                           │   (app.js)      │
                           └─────────┬───────┘
                                     │
                             ⑥ Loads Tableau
                            Embedding API v3
                                     │
                                     v
                           ┌─────────────────┐
                           │  Tableau Cloud  │
                           │   (External)    │
                           │                 │
                           │ *.online.       │
                           │ tableau.com     │
                           └─────────┬───────┘
                                     │
                            ⑦ Validates JWT &
                             Connected App
                            Domain Allowlist
                                     │
                                     v
                           ┌─────────────────┐
                           │    Dashboard    │
                           │   Embedded &    │
                           │   Rendered      │
                           │   in Browser    │
                           └─────────────────┘
```

## Traffic Flow Explanation

### ① User Access
- User navigates to `http://localhost:8088` in browser
- Request hits nginx reverse proxy

### ② Static Content Delivery
- nginx serves static frontend files from mounted volume
- Browser receives `index.html`, `app.js`, `styles.css`
- JavaScript begins execution

### ③ Authentication Request
- Frontend `app.js` makes POST request to auth server
- Request sent to `http://localhost:3000/get-tableau-token`
- Rate limiting applied (100 requests per 15 minutes)

### ④ JWT Generation
- Auth server (`server.js`) creates JWT token using:
  - Connected App Client ID (issuer)
  - Connected App Secret (signing key)
  - Connected App Secret ID (key identifier)
  - Username from environment
  - 5-minute expiry
  - Scopes: `tableau:views:embed`, `tableau:metrics:embed`

### ⑤ Token Response
- Auth server returns JWT in JSON response
- Frontend receives and stores token

### ⑥ Tableau Integration
- Frontend dynamically imports Tableau Embedding API v3
- Creates `TableauViz` component with:
  - Dashboard URL (VIZ_SRC)
  - JWT token for authentication
  - Toolbar hidden configuration

### ⑦ Dashboard Rendering
- Tableau Cloud validates:
  - JWT signature using Connected App secret
  - Token expiry and claims
  - Domain allowlist (must include localhost:8088)
- Dashboard renders in browser iframe
- First interactive event triggers loading completion

## Security Architecture

### Connected Apps Authentication
- **Direct Trust** model - no user login required
- JWT contains user identity for Tableau Cloud
- Token signed with shared secret between auth server and Tableau
- Domain allowlist prevents unauthorised embedding

### Network Security
- nginx reverse proxy handles external traffic
- Auth server only accessible internally via Docker network
- Frontend makes same-origin requests to avoid CORS issues
- Rate limiting prevents token abuse

### Container Isolation
```
Docker Network
├── nginx:80 → exposed as localhost:8088
├── auth-server:3000 → exposed as localhost:3000
└── volumes:
    ├── frontend/ → nginx:/usr/share/nginx/html:ro
    └── auth-server/ → node:/usr/src/app
```

## Key Components

| Component | Technology | Port | Purpose |
|-----------|------------|------|---------|
| **nginx** | nginx:latest | 8088 | Static file server & reverse proxy |
| **auth-server** | node:18 | 3000 | JWT generation for Tableau auth |
| **frontend** | Static HTML/JS | - | Tableau dashboard embedding |
| **Tableau Cloud** | External SaaS | 443 | Dashboard hosting & rendering |

## Configuration Dependencies

### Environment Variables (auth-server)
- `TABLEAU_CLIENT_ID` - Connected App identifier
- `TABLEAU_CLIENT_SECRET_VALUE` - Signing key for JWT
- `TABLEAU_CLIENT_SECRET_ID` - Key identifier in JWT header
- `TABLEAU_USERNAME` - User identity for dashboard access

### Frontend Configuration (config.js)
- `EMBED_API_URL` - Tableau Cloud pod-specific API endpoint
- `TOKEN_URL` - Auth server endpoint (localhost:3000)
- `VIZ_SRC` - Dashboard URL in embedding format