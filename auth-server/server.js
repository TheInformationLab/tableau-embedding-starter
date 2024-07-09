const express = require('express');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const { v1: uuidv1 } = require('uuid');
const cors = require('cors');
const app = express();
const port = 3000;

app.use(bodyParser.json());
app.use(cors());

const tableauConfig = {
    clientId: process.env.TABLEAU_CLIENT_ID,
    clientSecret: process.env.TABLEAU_CLIENT_SECRET_VALUE,
    kid: process.env.TABLEAU_CLIENT_SECRET_ID
};

console.log('Tableau Config:', tableauConfig);

// Generate JWT token
app.post('/get-tableau-token', (req, res) => {
    try {
        const username = "jonathan.macdonald@theinformationlab.co.uk"; // Replace with actual username logic if needed
        const uuid = uuidv1();
        const timenow = new Date().getTime();
        const expiry = timenow + (5 * 60 * 1000);

        console.log('Generating new token...');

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
        
        console.log('Token generated:', token);
        res.json({ token }); // Ensure this sends JSON response
    } catch (error) {
        console.error('Error generating Tableau token:', error);
        res.status(500).send('Error generating Tableau token');
    }
});

app.listen(port, () => {
    console.log(`Server running at https://tableautoken.hectictunes.com:${port}`);
});
