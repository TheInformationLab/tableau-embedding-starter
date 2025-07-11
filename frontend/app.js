import { EMBED_API_URL, TOKEN_URL, VIZ_SRC } from './config.js';

function showLoading() {
    const container = document.getElementById('tableauViz');
    container.innerHTML = '<div class="loading-spinner">Loading dashboard...</div>';
}

function hideLoading() {
    const container = document.getElementById('tableauViz');
    const loading = container.querySelector('.loading-spinner');
    if (loading) {
        loading.remove();
    }
}

async function fetchTableauToken() {
    const response = await fetch(TOKEN_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        }
    });
    
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch Tableau token: ${response.status} ${errorText}`);
    }
    
    const data = await response.json();
    if (!data.token) {
        throw new Error('Invalid token response - no token found');
    }
    
    return data.token;
}


async function initializeTableau() {
    const container = document.getElementById('tableauViz');
    
    try {
        showLoading();
        
        // Add timeout to fetch operations
        const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Request timeout')), 30000)
        );
        
        const token = await Promise.race([
            fetchTableauToken(),
            timeoutPromise
        ]);
        
        const { TableauViz, TableauEventType } = await import(EMBED_API_URL);
        const viz = new TableauViz();
        viz.src = VIZ_SRC;
        viz.token = token;
        viz.toolbar = 'hidden';

        viz.addEventListener(TableauEventType.FirstInteractive, function() {
            hideLoading();
            console.log('Tableau visualization initialized successfully');
        });
        
        viz.addEventListener(TableauEventType.FirstVizSizeKnown, function() {
            hideLoading();
        });

        container.appendChild(viz);
        
    } catch (error) {
        hideLoading();
        console.error('Error initializing Tableau visualization:', error);
        
        const errorDetails = getErrorMessage(error);
        const errEl = document.createElement('div');
        errEl.className = 'error-banner';
        errEl.innerHTML = `
            <h3>Dashboard Loading Failed</h3>
            <p>${errorDetails}</p>
            <button onclick="retryTableauLoad()">Retry</button>
        `;
        container.appendChild(errEl);
    }
}

function getErrorMessage(error) {
    if (error.message.includes('fetch')) {
        return 'Unable to connect to authentication server. Please check your connection.';
    } else if (error.message.includes('timeout')) {
        return 'Request timed out. Please try again.';
    } else if (error.message.includes('token')) {
        return 'Authentication failed. Please check server configuration.';
    } else {
        return 'An unexpected error occurred while loading the dashboard.';
    }
}

function retryTableauLoad() {
    const container = document.getElementById('tableauViz');
    container.innerHTML = '';
    initializeTableau();
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeTableau);
} else {
    initializeTableau();
}
