const API_URL = 'http://localhost:3000/api';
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

async function loadLinks() {
    try {
        const response = await fetch(`${API_URL}/links`);
        const links = await response.json();
        displayLinks(links);
    } catch (error) {
        console.error('Erro ao carregar links:', error);
        showError('Erro ao carregar links');
    }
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
                <button class="btn btn-success" onclick="copyLink('${link.id}')">Copiar</button>
                <button class="btn btn-primary" onclick="editLink('${link.id}')">Editar</button>
                <button class="btn btn-danger" onclick="deleteLink('${link.id}')">Excluir</button>
            </div>
        </div>
    `).join('');
}

async function handleAddLink(event) {
    event.preventDefault();
    
    const name = document.getElementById('linkName').value.trim();
    const url = document.getElementById('linkUrl').value.trim();
    
    if (!name || !url) {
        showError('Por favor, preencha todos os campos');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/links`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, url }),
        });
        
        if (response.ok) {
            document.getElementById('linkForm').reset();
            loadLinks();
            showSuccess('Link adicionado com sucesso!');
        } else {
            const error = await response.json();
            showError(error.error || 'Erro ao adicionar link');
        }
    } catch (error) {
        console.error('Erro ao adicionar link:', error);
        showError('Erro ao adicionar link');
    }
}

function editLink(id) {
    fetch(`${API_URL}/links`)
        .then(response => response.json())
        .then(links => {
            const link = links.find(l => l.id === id);
            if (link) {
                currentEditId = id;
                document.getElementById('editName').value = link.name;
                document.getElementById('editUrl').value = link.url;
                document.getElementById('editModal').style.display = 'block';
            }
        })
        .catch(error => {
            console.error('Erro ao carregar link para edição:', error);
            showError('Erro ao carregar link para edição');
        });
}

async function handleEditLink(event) {
    event.preventDefault();
    
    const name = document.getElementById('editName').value.trim();
    const url = document.getElementById('editUrl').value.trim();
    
    if (!name || !url) {
        showError('Por favor, preencha todos os campos');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/links/${currentEditId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, url }),
        });
        
        if (response.ok) {
            closeEditModal();
            loadLinks();
            showSuccess('Link atualizado com sucesso!');
        } else {
            const error = await response.json();
            showError(error.error || 'Erro ao atualizar link');
        }
    } catch (error) {
        console.error('Erro ao atualizar link:', error);
        showError('Erro ao atualizar link');
    }
}

async function deleteLink(id) {
    if (!confirm('Tem certeza que deseja excluir este link?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/links/${id}`, {
            method: 'DELETE',
        });
        
        if (response.ok) {
            loadLinks();
            showSuccess('Link excluído com sucesso!');
        } else {
            const error = await response.json();
            showError(error.error || 'Erro ao excluir link');
        }
    } catch (error) {
        console.error('Erro ao excluir link:', error);
        showError('Erro ao excluir link');
    }
}

function copyLink(id) {
    const linkUrl = `${window.location.origin}/redirect.html?id=${id}`;
    
    if (navigator.clipboard) {
        navigator.clipboard.writeText(linkUrl).then(() => {
            showSuccess('Link copiado para a área de transferência!');
        }).catch(() => {
            fallbackCopyTextToClipboard(linkUrl);
        });
    } else {
        fallbackCopyTextToClipboard(linkUrl);
    }
}

function fallbackCopyTextToClipboard(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
        document.execCommand('copy');
        showSuccess('Link copiado para a área de transferência!');
    } catch (err) {
        console.error('Erro ao copiar texto:', err);
        showError('Erro ao copiar link');
    }
    
    document.body.removeChild(textArea);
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