async function fetchTableauToken() {
    const response = await fetch('https://tableautoken.hectictunes.com/get-tableau-token', {
        method: 'POST'
    });
    if (!response.ok) {
        throw new Error('Failed to fetch Tableau token');
    }
    const data = await response.json();
    return data.token;
}

async function initializeTableau() {
    try {
        const token = await fetchTableauToken();
        const vizUrl = "https://10ax.online.tableau.com/t/jmacdev793245/views/Superstore_0/Overview";
        const containerDiv = document.getElementById('tableauViz');
        const options = {
            hideTabs: true,
            onFirstInteractive: function() {
                console.log('Tableau visualization initialized');
            },
            authType: 'custom', // Use string as per new embedding API
            token: token // Pass the token directly
        };
        const viz = new tableau.Viz(containerDiv, vizUrl, options);
    } catch (error) {
        console.error('Error initializing Tableau visualization:', error);
    }
}

window.onload = initializeTableau;