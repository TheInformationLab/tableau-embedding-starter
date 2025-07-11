const express = require('express');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const { v1: uuidv1 } = require('uuid');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
// Load environment variables from .env file if present
require('dotenv').config();
const app = express();
const port = process.env.PORT || 3000;

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
});

app.use(bodyParser.json({ limit: '10mb' }));
app.use(cors());
app.use('/get-tableau-token', limiter);

// Input validation middleware
const validateRequest = (req, res, next) => {
    // Basic request validation
    if (req.method === 'POST' && req.path === '/get-tableau-token') {
        // Add any specific validation if needed for token requests
        next();
    } else {
        next();
    }
};

// Validate required environment variables
const requiredEnvVars = ['TABLEAU_CLIENT_ID', 'TABLEAU_CLIENT_SECRET_VALUE', 'TABLEAU_CLIENT_SECRET_ID'];
for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
        console.error(`Missing required environment variable: ${envVar}`);
        process.exit(1);
    }
}

const tableauConfig = {
    clientId: process.env.TABLEAU_CLIENT_ID,
    clientSecret: process.env.TABLEAU_CLIENT_SECRET_VALUE,
    kid: process.env.TABLEAU_CLIENT_SECRET_ID
};

console.log('Server starting with Tableau Client ID:', tableauConfig.clientId);

// Generate JWT token
app.post('/get-tableau-token', validateRequest, (req, res) => {
    try {
        const username = process.env.TABLEAU_USERNAME ||
            "jonathan.macdonald@theinformationlab.co.uk";
        const uuid = uuidv1();
        const timenow = new Date().getTime();
        const expiry = timenow + (5 * 60 * 1000);

        const token = jwt.sign({
            iss: tableauConfig.clientId,
            sub: username,
            aud: "tableau",
            exp: Math.floor(expiry / 1000),
            iat: Math.floor(timenow / 1000),
            jti: uuid,
            scp: ["tableau:views:embed", "tableau:metrics:embed"]
        },
        tableauConfig.clientSecret,
        {
            algorithm: 'HS256',
            header: {
                'kid': tableauConfig.kid,
                'iss': tableauConfig.clientId
            }
        });
        
        res.json({ token });
    } catch (error) {
        console.error('Error generating Tableau token:', error);
        res.status(500).json({
            error: 'Error generating Tableau token',
            details: error.message,
        });
    }
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
