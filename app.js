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
        const tableauViz = document.getElementById('tableauViz');
        
        tableauViz.src = vizUrl;
        tableauViz.token = token;
        tableauViz.hideTabs = true;
        tableauViz.width = 800;
        tableauViz.height = 700;

        tableauViz.addEventListener('firstinteractive', function() {
            console.log('Tableau visualization initialized');
        });
    } catch (error) {
        console.error('Error initializing Tableau visualization:', error);
    }
}

window.onload = initializeTableau;