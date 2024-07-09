import {
    TableauViz,
    TableauEventType,
} from 'https://10ax.online.tableau.com/javascripts/api/tableau.embedding.3.latest.min.js';

async function fetchTableauToken() {
    console.log('Requesting new token...');
    const response = await fetch('https://tableautoken.hectictunes.com:3000/get-tableau-token', {
        method: 'POST'
    });
    if (!response.ok) {
        throw new Error('Failed to fetch Tableau token');
    }
    const data = await response.json();
    console.log('Token received:', data.token);
    return data.token;
}


async function initializeTableau() {
    try {
        const token = await fetchTableauToken();
        const viz = new TableauViz();
        viz.src = "https://10ax.online.tableau.com/t/jmacdev793245/views/Superstore_0/Overview";
        viz.token = token;
        viz.toolbar = 'hidden';

        viz.addEventListener(TableauEventType.FirstInteractive, function() {
            console.log('Tableau visualization initialized');
        });

        document.getElementById('tableauViz').appendChild(viz);
    } catch (error) {
        console.error('Error initializing Tableau visualization:', error);
    }
}

window.onload = initializeTableau;