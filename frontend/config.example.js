/**
 * Front-end configuration for Tableau embedding.
 *
 * IMPORTANT: Replace these placeholder values with your actual Tableau site details
 * before running the application.
 */

// Replace 'YOUR_TABLEAU_POD' with your actual Tableau Cloud pod name, e.g. 10ax
// Note: This is not the site name, but the pod name from your Tableau Cloud URL
// Example: If your URL is https://10ax.online.tableau.com, then '10ax' is your pod name
export const EMBED_API_URL =
  "https://YOUR_TABLEAU_POD.online.tableau.com/javascripts/api/tableau.embedding.3.latest.min.js";

// For local development, keep as localhost:3000 (points to auth-server container)
// For production, change to your actual token server URL
export const TOKEN_URL = "http://localhost:3000/get-tableau-token";

// Replace with your actual dashboard URL from Tableau Cloud
// IMPORTANT: Use the EMBEDDING format, NOT the browser URL format
// ❌ Browser format: https://site.online.tableau.com/#/site/mysite/views/Dashboard/View
// ✅ Embedding format: https://site.online.tableau.com/t/mysite/views/Dashboard/View
// Note: Replace #/site/ with /t/ for embedding
export const VIZ_SRC =
  "https://YOUR_TABLEAU_POD.online.tableau.com/t/YOUR_SITE_NAME/views/YOUR_WORKBOOK/YOUR_VIEW";

// Optional: Static preview image shown before interactive viz loads.
// For private content, host a pre-generated image via a CDN/proxy and put the URL here.
// If left empty, the app will attempt to derive a PNG URL from VIZ_SRC.
export const PREVIEW_IMAGE_SRC = "";

// Optional: If true, the interactive viz is only loaded after the user clicks
// on the preview image. This avoids impressions until user intent.
export const CLICK_TO_ACTIVATE = true;

// Optional: Only fetch the preview image when it becomes visible in the viewport.
export const LAZY_LOAD_PREVIEW = true;
