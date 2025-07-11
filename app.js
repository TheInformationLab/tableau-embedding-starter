import { EMBED_API_URL, TOKEN_URL, VIZ_SRC } from './config.js';

async function fetchTableauToken() {
    console.log('Requesting new token...');
    const response = await fetch(TOKEN_URL, {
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
        const { TableauViz, TableauEventType } = await import(EMBED_API_URL);
        const viz = new TableauViz();
        viz.src = VIZ_SRC;
        viz.token = token;
        viz.toolbar = 'hidden';

        viz.addEventListener(TableauEventType.FirstInteractive, function() {
            console.log('Tableau visualization initialized');
        });

        document.getElementById('tableauViz').appendChild(viz);
    } catch (error) {
        console.error('Error initializing Tableau visualization:', error);
        const container = document.getElementById('tableauViz');
        const errEl = document.createElement('div');
        errEl.className = 'error-banner';
        errEl.textContent = 'Failed to load dashboard. Click to retry.';
        errEl.onclick = () => {
            errEl.remove();
            initializeTableau();
        };
        container.appendChild(errEl);
    }
}

window.onload = initializeTableau;
