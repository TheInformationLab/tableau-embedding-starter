import { EMBED_API_URL, TOKEN_URL, VIZ_SRC, PREVIEW_IMAGE_SRC, CLICK_TO_ACTIVATE, LAZY_LOAD_PREVIEW } from './config.js';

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

let interactiveLoaded = false;

function buildPreviewImageUrl() {
    if (PREVIEW_IMAGE_SRC && PREVIEW_IMAGE_SRC.trim().length > 0) return PREVIEW_IMAGE_SRC.trim();
    try {
        // Prefer using the local auth server proxy if TOKEN_URL is configured
        const tokenServerOrigin = new URL(TOKEN_URL).origin;
        const proxied = `${tokenServerOrigin}/preview-image?viz=${encodeURIComponent(VIZ_SRC)}`;
        return proxied;
    } catch (_) {
        return `${VIZ_SRC}.png?:showVizHome=no&:display_count=n`;
    }
}

function renderPreviewImage() {
    const container = document.getElementById('tableauViz');
    container.innerHTML = '';
    const wrapper = document.createElement('div');
    wrapper.className = 'preview-wrapper';

    const img = document.createElement('img');
    img.className = 'preview-image';
    img.alt = 'Dashboard preview image';
    img.decoding = 'async';
    img.loading = 'lazy';
    img.src = buildPreviewImageUrl();

    const overlay = document.createElement('div');
    overlay.className = 'preview-overlay';
    overlay.innerHTML = `
        <div class="cta">
            <div class="cta-title">Click to explore</div>
            <div class="cta-sub">Load interactive dashboard</div>
        </div>
    `;

    const clickHandler = () => {
        if (interactiveLoaded) return;
        loadInteractiveViz();
    };
    wrapper.addEventListener('click', clickHandler, { once: true });

    wrapper.appendChild(img);
    wrapper.appendChild(overlay);
    container.appendChild(wrapper);

    img.addEventListener('error', () => {
        overlay.classList.add('preview-overlay-visible');
    });
}

async function loadInteractiveViz() {
    if (interactiveLoaded) return;
    interactiveLoaded = true;
    const container = document.getElementById('tableauViz');

    try {
        showLoading();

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

        container.innerHTML = '';
        container.appendChild(viz);

    } catch (error) {
        hideLoading();
        interactiveLoaded = false;
        console.error('Error initializing Tableau visualization:', error);

        const errorDetails = getErrorMessage(error);
        const errEl = document.createElement('div');
        errEl.className = 'error-banner';
        errEl.innerHTML = `
            <h3>Dashboard Loading Failed</h3>
            <p>${errorDetails}</p>
            <button onclick="retryTableauLoad()">Try Again</button>
        `;
        const containerEl = document.getElementById('tableauViz');
        containerEl.innerHTML = '';
        containerEl.appendChild(errEl);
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
    loadInteractiveViz();
}

function init() {
    if (CLICK_TO_ACTIVATE) {
        const setup = () => {
            if (LAZY_LOAD_PREVIEW && 'IntersectionObserver' in window) {
                const target = document.getElementById('tableauViz');
                const io = new IntersectionObserver((entries, observer) => {
                    for (const entry of entries) {
                        if (entry.isIntersecting) {
                            renderPreviewImage();
                            observer.disconnect();
                        }
                    }
                }, { rootMargin: '200px' });
                io.observe(target);
            } else {
                renderPreviewImage();
            }
        };
        setup();
    } else {
        loadInteractiveViz();
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
