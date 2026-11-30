const http = require('http');
const path = require('path');
const express = require('express');
const setupWebSocket = require('./src/websocket');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve os arquivos estáticos da interface do usuário
app.use(express.static(path.join(__dirname, 'public')));

// Cria o servidor HTTP e acopla o servidor WebSocket nele
const server = http.createServer(app);
setupWebSocket(server);

server.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
