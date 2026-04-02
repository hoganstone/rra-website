export default defineEventHandler((event) => {
  setResponseHeader(event, 'Content-Type', 'text/html; charset=utf-8')

  return `<!DOCTYPE html>
<html lang="zh-TW">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>RRA API 文件</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
  <style>
    body { margin: 0; font-family: 'Segoe UI', system-ui, sans-serif; }

    #rra-header {
      background: linear-gradient(135deg, #14532d 0%, #166534 60%, #15803d 100%);
      color: #fff;
      padding: 24px 32px 20px;
      display: flex;
      align-items: center;
      gap: 16px;
      box-shadow: 0 2px 8px rgba(0,0,0,.25);
    }
    #rra-header h1 { margin: 0; font-size: 1.4rem; font-weight: 700; }
    #rra-header p  { margin: 4px 0 0; font-size: .85rem; opacity: .8; }

    .swagger-ui .topbar { display: none; }
    .swagger-ui .opblock-tag { border-bottom: 2px solid #dcfce7; }
    .swagger-ui .opblock-tag:hover { background: #dcfce7; }
    .swagger-ui .opblock.opblock-get .opblock-summary-method { background: #16a34a; }
    .swagger-ui .btn.authorize { border-color: #16a34a; color: #16a34a; }
    .swagger-ui .btn.authorize svg { fill: #16a34a; }

    #swagger-ui { max-width: 1280px; margin: 0 auto; padding: 0 16px 48px; }
  </style>
</head>
<body>
  <div id="rra-header">
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="20" fill="rgba(255,255,255,.12)"/>
      <path d="M20 8C20 8 10 14 10 22C10 27.523 14.477 32 20 32C25.523 32 30 27.523 30 22C30 14 20 8 20 8Z" fill="#86efac"/>
      <path d="M20 32L20 18M20 18C20 18 17 22 14 22" stroke="#14532d" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
    <div>
      <h1>RRA 資源再生協會 — API 文件</h1>
      <p>Nuxt 3 / Nitro &nbsp;|&nbsp; Supabase (PostgreSQL) &nbsp;|&nbsp; v1.0</p>
    </div>
  </div>

  <div id="swagger-ui"></div>

  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"><\/script>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-standalone-preset.js"><\/script>
  <script>
    window.onload = function () {
      SwaggerUIBundle({
        url: '/openapi.yaml',
        dom_id: '#swagger-ui',
        presets: [SwaggerUIBundle.presets.apis, SwaggerUIStandalonePreset],
        layout: 'StandaloneLayout',
        deepLinking: true,
        displayRequestDuration: true,
        defaultModelsExpandDepth: 1,
        defaultModelExpandDepth: 2,
        docExpansion: 'list',
        persistAuthorization: true,
        tryItOutEnabled: false,
        filter: true,
      });
    };
  <\/script>
</body>
</html>`
})
