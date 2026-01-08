# Gerenciador de Links com Contador de Cliques

Um sistema completo para criar, gerenciar e acompanhar links personalizados com contador de cliques integrado.

## 🚀 Funcionalidades

- ✅ Criar links personalizados com nomes únicos
- ✅ Contador automático de cliques
- ✅ Editar nome e URL dos links
- ✅ Excluir links
- ✅ Interface web responsiva e intuitiva
- ✅ Sistema de redirecionamento com contagem
- ✅ Visualização de estatísticas por link

## 📁 Estrutura do Projeto

```
cliquebat/
├── backend/
│   ├── src/
│   │   └── server.js          # Servidor Express
│   ├── data/
│   │   └── links.json         # Banco de dados JSON
│   └── package.json           # Dependências do backend
├── frontend/
│   ├── index.html             # Página principal
│   ├── styles.css             # Estilos CSS
│   ├── script.js              # JavaScript da aplicação
│   └── redirect.html          # Página de redirecionamento
└── README.md                  # Este arquivo
```

## 🛠️ Instalação e Configuração

### 1. Instalar dependências do backend

```bash
cd backend
npm install
```

### 2. Iniciar o servidor backend

```bash
npm start
# ou para desenvolvimento
npm run dev
```

O servidor irá rodar na porta 3000: `http://localhost:3000`

### 3. Abrir o frontend

Abra o arquivo `frontend/index.html` no seu navegador ou use um servidor web local:

```bash
cd frontend
# Se tiver Python instalado:
python -m http.server 8080
# Ou com Node.js:
npx http-server -p 8080
```

Acesse: `http://localhost:8080`

## 📖 Como Usar

### 1. Adicionar um novo link
- Digite um nome para o link
- Digite a URL completa (incluindo https://)
- Clique em "Adicionar Link"

### 2. Compartilhar o link
- Clique no botão "Copiar" para copiar o link de rastreamento
- O link terá o formato: `http://localhost:8080/redirect.html?id=ID_DO_LINK`

### 3. Acompanhar cliques
- O contador de cliques é atualizado automaticamente
- Veja quantas vezes cada link foi clicado
- Acompanhe a data de criação de cada link

### 4. Gerenciar links
- **Editar**: Altere o nome ou URL do link
- **Excluir**: Remova o link permanentemente

## 🔧 Tecnologias Utilizadas

- **Backend**: Node.js, Express.js
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Banco de Dados**: JSON local
- **Estilo**: CSS moderno com gradientes e animações

## 🎯 Endpoints da API

### GET /api/links
Retorna todos os links cadastrados

### POST /api/links
Cria um novo link
```json
{
  "name": "Nome do Link",
  "url": "https://exemplo.com"
}
```

### PUT /api/links/:id
Atualiza um link existente
```json
{
  "name": "Novo Nome",
  "url": "https://novo-url.com"
}
```

### DELETE /api/links/:id
Remove um link

### GET /api/links/:id/redirect
Redireciona para a URL original e incrementa o contador

## 🚀 Pronto para Produção

Para usar em produção, considere:

1. **Segurança**: Adicione validação de URLs e proteção contra spam
2. **Banco de Dados**: Substitua o JSON por um banco real (MongoDB, PostgreSQL)
3. **Autenticação**: Adicione sistema de login para gerenciar links
4. **Analytics**: Implemente estatísticas mais detalhadas
5. **Hospedagem**: Use serviços como Heroku, Vercel, ou AWS

## 🤝 Contribuições

Sinta-se à vontade para contribuir com melhorias!

## 📄 Licença

Este projeto está disponível para uso livre e modificação.