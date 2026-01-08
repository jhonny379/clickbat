const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, '..', 'data', 'links.json');

app.use(cors());
app.use(bodyParser.json());

async function loadLinks() {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return {};
    }
}

async function saveLinks(links) {
    await fs.writeFile(DATA_FILE, JSON.stringify(links, null, 2));
}

app.get('/api/links', async (req, res) => {
    const links = await loadLinks();
    const linksArray = Object.values(links).map(link => ({
        id: link.id,
        name: link.name,
        url: link.url,
        clicks: link.clicks,
        createdAt: link.createdAt
    }));
    res.json(linksArray);
});

app.post('/api/links', async (req, res) => {
    const { name, url } = req.body;
    
    if (!name || !url) {
        return res.status(400).json({ error: 'Nome e URL são obrigatórios' });
    }

    const links = await loadLinks();
    const id = uuidv4();
    
    const newLink = {
        id,
        name,
        url,
        clicks: 0,
        createdAt: new Date().toISOString()
    };
    
    links[id] = newLink;
    await saveLinks(links);
    
    res.json(newLink);
});

app.put('/api/links/:id', async (req, res) => {
    const { id } = req.params;
    const { name, url } = req.body;
    
    const links = await loadLinks();
    
    if (!links[id]) {
        return res.status(404).json({ error: 'Link não encontrado' });
    }
    
    links[id].name = name || links[id].name;
    links[id].url = url || links[id].url;
    
    await saveLinks(links);
    res.json(links[id]);
});

app.delete('/api/links/:id', async (req, res) => {
    const { id } = req.params;
    const links = await loadLinks();
    
    if (!links[id]) {
        return res.status(404).json({ error: 'Link não encontrado' });
    }
    
    delete links[id];
    await saveLinks(links);
    res.json({ message: 'Link deletado com sucesso' });
});

app.get('/api/links/:id/redirect', async (req, res) => {
    const { id } = req.params;
    const links = await loadLinks();
    
    if (!links[id]) {
        return res.status(404).json({ error: 'Link não encontrado' });
    }
    
    links[id].clicks += 1;
    await saveLinks(links);
    
    res.redirect(links[id].url);
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});