const { esc } = require('./esc');
const { NAV_HTML, FOOTER_HTML } = require('./shell');

function renderPage({ title, description, canonical, image, ogType = 'website', headExtra = '', main }) {
  return `<!DOCTYPE html>
<html lang="fr"><head>
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-KP7FCM8K');</script>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="canonical" href="${esc(canonical)}">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:type" content="${esc(ogType)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
${image ? `<meta property="og:image" content="${esc(image)}">\n` : ''}<link rel="stylesheet" href="/css/style.css">
<link rel="stylesheet" href="/css/responsive.css">
<link rel="stylesheet" href="/css/catalogue.css">
<link rel="icon" type="image/svg+xml" href="/images/favicon.svg">
${headExtra}
</head><body>
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-KP7FCM8K" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
${NAV_HTML}
${main}
${FOOTER_HTML}
<script src="/js/main.js"></script>
</body></html>`;
}

module.exports = { renderPage, esc };
