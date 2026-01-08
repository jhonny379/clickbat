// Versão local que não precisa de servidor backend
// Usa localStorage para armazenar os dados

let currentEditId = null;

document.addEventListener('DOMContentLoaded', () => {
    loadLinks();
    setupEventListeners();
});

function setupEventListeners() {
    document.getElementById('linkForm').addEventListener('submit', handleAddLink);
    document.getElementById('editForm').addEventListener('submit', handleEditLink);
    document.getElementById('cancelEdit').addEventListener('click', closeEditModal);
    document.querySelector('.close').addEventListener('click', closeEditModal);
    
    window.addEventListener('click', (event) => {
        if (event.target === document.getElementById('editModal')) {
            closeEditModal();
        }
    });
}

function loadLinks() {
    const links = getStoredLinks();
    displayLinks(links);
}

function getStoredLinks() {
    const stored = localStorage.getItem('linkTrackerLinks');
    return stored ? JSON.parse(stored) : [];
}

function saveLinks(links) {
    localStorage.setItem('linkTrackerLinks', JSON.stringify(links));
}

function displayLinks(links) {
    const linksList = document.getElementById('linksList');
    
    if (links.length === 0) {
        linksList.innerHTML = '<p class="no-links">Nenhum link cadastrado ainda.</p>';
        return;
    }
    
    linksList.innerHTML = links.map(link => `
        <div class="link-item">
            <div class="link-info">
                <div class="link-name">${escapeHtml(link.name)}</div>
                <div class="link-url">${escapeHtml(link.url)}</div>
                <div class="link-stats">
                    <span class="click-count">${link.clicks} cliques</span>
                    <small>Criado em: ${new Date(link.createdAt).toLocaleDateString('pt-BR')}</small>
                </div>
            </div>
            <div class="link-actions">
                <button class="btn btn-success" onclick="openLink('${link.id}')">Abrir</button>
                <button class="btn btn-primary" onclick="editLink('${link.id}')">Editar</button>
                <button class="btn btn-danger" onclick="deleteLink('${link.id}')">Excluir</button>
            </div>
        </div>
    `).join('');
}

function handleAddLink(event) {
    event.preventDefault();
    
    const name = document.getElementById('linkName').value.trim();
    const url = document.getElementById('linkUrl').value.trim();
    
    if (!name || !url) {
        showError('Por favor, preencha todos os campos');
        return;
    }
    
    const links = getStoredLinks();
    const newLink = {
        id: generateId(),
        name,
        url,
        clicks: 0,
        createdAt: new Date().toISOString()
    };
    
    links.push(newLink);
    saveLinks(links);
    
    document.getElementById('linkForm').reset();
    displayLinks(links);
    showSuccess('Link adicionado com sucesso!');
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function editLink(id) {
    const links = getStoredLinks();
    const link = links.find(l => l.id === id);
    
    if (link) {
        currentEditId = id;
        document.getElementById('editName').value = link.name;
        document.getElementById('editUrl').value = link.url;
        document.getElementById('editModal').style.display = 'block';
    }
}

function handleEditLink(event) {
    event.preventDefault();
    
    const name = document.getElementById('editName').value.trim();
    const url = document.getElementById('editUrl').value.trim();
    
    if (!name || !url) {
        showError('Por favor, preencha todos os campos');
        return;
    }
    
    const links = getStoredLinks();
    const linkIndex = links.findIndex(l => l.id === currentEditId);
    
    if (linkIndex !== -1) {
        links[linkIndex].name = name;
        links[linkIndex].url = url;
        saveLinks(links);
        
        closeEditModal();
        displayLinks(links);
        showSuccess('Link atualizado com sucesso!');
    }
}

function deleteLink(id) {
    if (!confirm('Tem certeza que deseja excluir este link?')) {
        return;
    }
    
    const links = getStoredLinks();
    const filteredLinks = links.filter(l => l.id !== id);
    
    saveLinks(filteredLinks);
    displayLinks(filteredLinks);
    showSuccess('Link excluído com sucesso!');
}

function openLink(id) {
    const links = getStoredLinks();
    const link = links.find(l => l.id === id);
    
    if (link) {
        // Incrementar contador
        link.clicks += 1;
        saveLinks(links);
        
        // Atualizar display
        displayLinks(links);
        
        // Abrir link em nova aba
        window.open(link.url, '_blank');
        
        showSuccess(`Link aberto! Total de cliques: ${link.clicks}`);
    }
}

function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    currentEditId = null;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showError(message) {
    alert(`❌ ${message}`);
}

function showSuccess(message) {
    alert(`✅ ${message}`);
}