const express = require('express');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const { v1: uuidv1 } = require('uuid');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const axios = require('axios');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Security and middleware configuration
app.use(bodyParser.json({ limit: '10mb' }));
app.use(cors());

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/get-tableau-token', limiter);
app.use('/preview-image', limiter);

// Environment variables validation
const requiredEnvVars = ['TABLEAU_CLIENT_ID', 'TABLEAU_CLIENT_SECRET_VALUE', 'TABLEAU_CLIENT_SECRET_ID', 'TABLEAU_USERNAME'];
for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
        console.error(`Missing required environment variable: ${envVar}`);
        process.exit(1);
    }
}

const tableauConfig = {
    clientId: process.env.TABLEAU_CLIENT_ID,
    clientSecret: process.env.TABLEAU_CLIENT_SECRET_VALUE,
    kid: process.env.TABLEAU_CLIENT_SECRET_ID,
    username: process.env.TABLEAU_USERNAME,
    authHost: process.env.TABLEAU_API_HOST,
};

// Validate auth host configuration
if (!tableauConfig.authHost) {
    console.error('Missing required TABLEAU_API_HOST environment variable');
    process.exit(1);
}

console.log('Server starting with Tableau Client ID:', tableauConfig.clientId);
console.log('Authentication Host:', tableauConfig.authHost);

/**
 * Generate a Connected Apps JWT token with specified scopes
 * @param {string[]} scopes - Array of Tableau scopes
 * @returns {string} - Signed JWT token
 */
function generateConnectedAppsJWT(scopes) {
    const uuid = uuidv1();
    const now = Date.now();
    const expiry = now + (5 * 60 * 1000); // 5 minutes

    return jwt.sign({
        iss: tableauConfig.clientId,
        sub: tableauConfig.username,
        aud: 'tableau',
        exp: Math.floor(expiry / 1000),
        iat: Math.floor(now / 1000),
        jti: uuid,
        scp: scopes
    }, tableauConfig.clientSecret, {
        algorithm: 'HS256',
        header: {
            'kid': tableauConfig.kid,
            'iss': tableauConfig.clientId
        }
    });
}

/**
 * Extract site content URL from viz URL path
 * @param {string} vizUrl - Full visualization URL
 * @returns {string} - Site content URL or empty string
 */
function extractSiteContentUrl(vizUrl) {
    try {
        const url = new URL(vizUrl);
        const pathParts = url.pathname.split('/').filter(Boolean);
        const tIndex = pathParts.indexOf('t');
        return (tIndex >= 0 && pathParts.length > tIndex + 1) ? pathParts[tIndex + 1] : '';
    } catch {
        return '';
    }
}

/**
 * Parse workbook and view names from viz URL
 * @param {string} vizUrl - Full visualization URL
 * @returns {object} - Object containing workbookName and viewName
 */
function parseVizUrl(vizUrl) {
    const url = new URL(vizUrl);
    const pathParts = url.pathname.split('/').filter(Boolean);
    const viewsIndex = pathParts.indexOf('views');

    if (viewsIndex === -1 || pathParts.length < viewsIndex + 3) {
        throw new Error('Invalid viz URL format - cannot extract workbook/view names');
    }

    return {
        workbookName: pathParts[viewsIndex + 1],
        viewName: pathParts[viewsIndex + 2]
    };
}

/**
 * Authenticate with Tableau REST API using JWT
 * @param {string} jwtToken - JWT token for authentication
 * @param {string} siteContentUrl - Site content URL
 * @returns {Promise<object>} - Authentication response with token and site LUID
 */
async function authenticateWithTableau(jwtToken, siteContentUrl) {
    const authUrl = `${tableauConfig.authHost}/api/3.21/auth/signin`;
    const xmlPayload = siteContentUrl
        ? `<tsRequest><credentials jwt="${jwtToken}"><site contentUrl="${siteContentUrl}"/></credentials></tsRequest>`
        : `<tsRequest><credentials jwt="${jwtToken}"/></tsRequest>`;

    const response = await axios.post(authUrl, xmlPayload, {
        headers: {
            'Content-Type': 'application/xml',
            'Accept': 'application/xml'
        },
        validateStatus: (status) => status >= 200 && status < 500
    });

    if (response.status !== 200) {
        const error = new Error('Failed to authenticate with Tableau');
        error.statusCode = response.status;
        error.details = response.data;
        throw error;
    }

    // Extract credentials from XML response
    const tokenMatch = response.data.match(/token="([^"]+)"/);
    const siteIdMatch = response.data.match(/<site[^>]+id="([^"]+)"/);

    if (!tokenMatch || !siteIdMatch) {
        const error = new Error('Failed to extract credentials from authentication response');
        error.statusCode = 401;
        throw error;
    }

    return {
        token: tokenMatch[1],
        siteLuid: siteIdMatch[1]
    };
}

/**
 * Find view LUID by workbook and view name
 * @param {string} xTableauAuth - X-Tableau-Auth token
 * @param {string} siteLuid - Site LUID
 * @param {string} workbookName - Workbook name
 * @param {string} viewName - View name
 * @returns {Promise<string>} - View LUID
 */
async function findViewLuid(xTableauAuth, siteLuid, workbookName, viewName) {
    // Try with trailing space first (common Tableau issue)
    const viewsApiUrl = `${tableauConfig.authHost}/api/3.21/sites/${siteLuid}/views?filter=workbookName:eq:${encodeURIComponent(workbookName)},name:eq:${encodeURIComponent(viewName + ' ')}`;

    const response = await axios.get(viewsApiUrl, {
        headers: {
            'X-Tableau-Auth': xTableauAuth,
            'Accept': 'application/xml'
        },
        validateStatus: (status) => status >= 200 && status < 500
    });

    if (response.status !== 200) {
        const error = new Error('Failed to query views');
        error.statusCode = response.status;
        throw error;
    }

    const viewIdMatch = response.data.match(/<view[^>]+id="([^"]+)"/);
    if (!viewIdMatch) {
        // Try without trailing space
        const exactNameUrl = `${tableauConfig.authHost}/api/3.21/sites/${siteLuid}/views?filter=workbookName:eq:${encodeURIComponent(workbookName)},name:eq:${encodeURIComponent(viewName)}`;
        const exactResponse = await axios.get(exactNameUrl, {
            headers: {
                'X-Tableau-Auth': xTableauAuth,
                'Accept': 'application/xml'
            },
            validateStatus: (status) => status >= 200 && status < 500
        });

        const exactViewIdMatch = exactResponse.data.match(/<view[^>]+id="([^"]+)"/);
        if (!exactViewIdMatch) {
            const error = new Error(`View not found: ${workbookName}/${viewName}`);
            error.statusCode = 404;
            throw error;
        }
        return exactViewIdMatch[1];
    }

    return viewIdMatch[1];
}

// Generate JWT token for embedding
app.post('/get-tableau-token', async (_req, res) => {
    try {
        const token = generateConnectedAppsJWT([
            'tableau:views:embed',
            'tableau:metrics:embed',
            'tableau:views:download'
        ]);

        res.json({ token });
    } catch (error) {
        console.error('Error generating Tableau token:', error.message);
        res.status(500).json({
            error: 'Error generating Tableau token',
            details: error.message
        });
    }
});

// Preview image proxy endpoint
app.get('/preview-image', async (req, res) => {
    try {
        const { viz: vizUrl } = req.query;
        if (!vizUrl) {
            return res.status(400).json({ error: 'Missing viz query parameter' });
        }

        // Parse URL components
        const siteContentUrl = extractSiteContentUrl(vizUrl);
        const { workbookName, viewName } = parseVizUrl(vizUrl);

        // Generate JWT and authenticate
        const jwtToken = generateConnectedAppsJWT(['tableau:content:read', 'tableau:views:download']);
        const { token: xTableauAuth, siteLuid } = await authenticateWithTableau(jwtToken, siteContentUrl);

        // Find view LUID
        const viewLuid = await findViewLuid(xTableauAuth, siteLuid, workbookName, viewName);

        // Fetch image
        const imageApiUrl = `${tableauConfig.authHost}/api/3.21/sites/${siteLuid}/views/${viewLuid}/image?resolution=high`;
        const imageResponse = await axios.get(imageApiUrl, {
            headers: {
                'X-Tableau-Auth': xTableauAuth
            },
            responseType: 'stream',
            validateStatus: (status) => status >= 200 && status < 500
        });

        if (imageResponse.status !== 200) {
            const error = new Error('Failed to fetch preview image');
            error.statusCode = imageResponse.status;
            throw error;
        }

        // Stream image to client
        res.setHeader('Content-Type', 'image/png');
        res.setHeader('Cache-Control', 'public, max-age=300');
        imageResponse.data.pipe(res);

    } catch (error) {
        console.error('Error in /preview-image:', error.message);

        const statusCode = error.statusCode || 500;
        const response = {
            error: 'Preview image proxy error',
            details: error.message
        };

        // Add debug info for client errors (4xx)
        if (statusCode >= 400 && statusCode < 500) {
            response.debug = {
                vizUrl: req.query.viz,
                statusCode
            };
        }

        res.status(statusCode).json(response);
    }
});

// Health check endpoint
app.get('/health', (_req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        version: process.env.npm_package_version || '1.0.0'
    });
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
    console.log(`Health check available at http://localhost:${port}/health`);
});