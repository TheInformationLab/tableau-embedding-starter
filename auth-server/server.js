const express = require('express');
const axios = require('axios');
const bodyParser = require('body-parser');
const app = express();
const port = 3000;

app.use(bodyParser.json());

const tableauConfig = {
    clientId: process.env.TABLEAU_CLIENT_ID,
    clientSecret: process.env.TABLEAU_CLIENT_SECRET,
    tokenUrl: 'https://online.tableau.com/api/3.10/auth/token', // Adjust based on your Tableau Server version
    tableauServerUrl: 'https://online.tableau.com',
    tableauSite: 'jmacdev793245'
};

app.post('/get-tableau-token', async (req, res) => {
    try {
        const response = await axios.post(tableauConfig.tokenUrl, {
            client_id: tableauConfig.clientId,
            client_secret: tableauConfig.clientSecret,
            redirect_uri: 'YOUR_CONNECTED_APP_REDIRECT_URI',
            grant_type: 'client_credentials'
        });

        res.json({ token: response.data.access_token });
    } catch (error) {
        console.error('Error fetching Tableau token:', error);
        res.status(500).send('Error fetching Tableau token');
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
