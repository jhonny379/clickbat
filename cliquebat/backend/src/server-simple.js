// Script para inicializar o servidor sem npm
// Execute com: node src/server-simple.js

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 3000;
const DATA_FILE = path.join(__dirname, '..', 'data', 'links.json');

// Funções auxiliares
function loadLinks() {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return {};
    }
}

function saveLinks(links) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(links, null, 2));
}

function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

function corsHeaders(res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

// Servidor HTTP
const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathParts = parsedUrl.pathname.split('/').filter(part => part);
    
    // CORS
    corsHeaders(res);
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    // Rota: GET /api/links
    if (req.method === 'GET' && pathParts.length === 2 && pathParts[0] === 'api' && pathParts[1] === 'links') {
        const links = loadLinks();
        const linksArray = Object.values(links).map(link => ({
            id: link.id,
            name: link.name,
            url: link.url,
            clicks: link.clicks,
            createdAt: link.createdAt
        }));
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(linksArray));
        return;
    }
    
    // Rota: POST /api/links
    if (req.method === 'POST' && pathParts.length === 2 && pathParts[0] === 'api' && pathParts[1] === 'links') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                const { name, url } = JSON.parse(body);
                
                if (!name || !url) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Nome e URL são obrigatórios' }));
                    return;
                }
                
                const links = loadLinks();
                const id = generateId();
                
                const newLink = {
                    id,
                    name,
                    url,
                    clicks: 0,
                    createdAt: new Date().toISOString()
                };
                
                links[id] = newLink;
                saveLinks(links);
                
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(newLink));
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Dados inválidos' }));
            }
        });
        return;
    }
    
    // Rota: PUT /api/links/:id
    if (req.method === 'PUT' && pathParts.length === 3 && pathParts[0] === 'api' && pathParts[1] === 'links') {
        const id = pathParts[2];
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                const { name, url } = JSON.parse(body);
                const links = loadLinks();
                
                if (!links[id]) {
                    res.writeHead(404, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Link não encontrado' }));
                    return;
                }
                
                links[id].name = name || links[id].name;
                links[id].url = url || links[id].url;
                
                saveLinks(links);
                
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(links[id]));
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Dados inválidos' }));
            }
        });
        return;
    }
    
    // Rota: DELETE /api/links/:id
    if (req.method === 'DELETE' && pathParts.length === 3 && pathParts[0] === 'api' && pathParts[1] === 'links') {
        const id = pathParts[2];
        const links = loadLinks();
        
        if (!links[id]) {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Link não encontrado' }));
            return;
        }
        
        delete links[id];
        saveLinks(links);
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Link deletado com sucesso' }));
        return;
    }
    
    // Rota: GET /api/links/:id/redirect
    if (req.method === 'GET' && pathParts.length === 4 && pathParts[0] === 'api' && pathParts[1] === 'links' && pathParts[3] === 'redirect') {
        const id = pathParts[2];
        const links = loadLinks();
        
        if (!links[id]) {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Link não encontrado' }));
            return;
        }
        
        links[id].clicks += 1;
        saveLinks(links);
        
        res.writeHead(302, { 'Location': links[id].url });
        res.end();
        return;
    }
    
    // Rota não encontrada
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Rota não encontrada' }));
});

server.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
    console.log(`📊 API disponível em http://localhost:${PORT}/api`);
});