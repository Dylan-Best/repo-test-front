const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8080;
// 1. On récupère l'URL du backend depuis les variables d'environnement (avec un fallback)
const API_URL = process.env.API_URL || "http://localhost:3000"; 

const server = http.createServer((req, res) => {
  // . Autoriser les requêtes venant de n'importe quel origine (pour le dev)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Gérer la requête preflight OPTIONS (souvent la cause des échecs CORS)
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
        }
  const filePath = path.join(__dirname, 'index.html');
  
  // 2. On lit le fichier en UTF-8 pour pouvoir modifier le texte
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) {
      res.writeHead(500);
      return res.end('Error loading index.html');
    }

    // 3. On injecte la variable dans une balise <script> juste avant la fermeture de </head>
    const scriptInjection = `<script>window.API_URL_INJECTED = "${API_URL}";</script>`;
    let htmlWithInjection = data.replace('</head>', `${scriptInjection}\n  </head>`);

    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(htmlWithInjection);
  });
});

server.listen(PORT, () => {
  console.log(`test-front listening on port ${PORT}`);
  console.log(`API_URL injectée pour le frontend : ${API_URL}`); // Tu verras ça dans les logs Docker !
});
