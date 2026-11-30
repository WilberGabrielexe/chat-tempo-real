const WebSocket = require('ws');
const { getMessages, saveMessage } = require('./storage');

function setupWebSocket(server) {
    const wss = new WebSocket.Server({ server });

    // Envia um payload JSON para todos os clientes conectados
    function broadcast(payload) {
        const data = JSON.stringify(payload);
        wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(data);
            }
        });
    }

    wss.on('connection', (ws) => {
        console.log('Novo cliente conectado via WebSocket.');

        // Envia o histórico persistido no JSON assim que o cliente conecta
        const history = getMessages();
        ws.send(JSON.stringify({
            type: 'history',
            messages: history
        }));

        ws.on('message', (rawMessage) => {
            try {
                const parsed = JSON.parse(rawMessage);

                // Evento quando um usuário entra no chat com seu nome
                if (parsed.type === 'join' && parsed.user) {
                    ws.username = parsed.user.trim();
                    broadcast({
                        type: 'system',
                        text: `${ws.username} entrou no chat.`
                    });
                    return;
                }

                // Evento de envio de nova mensagem
                if (parsed.type === 'message' && parsed.text && parsed.user) {
                    const cleanText = parsed.text.trim();
                    if (!cleanText) return;

                    const saved = saveMessage({
                        user: parsed.user.trim(),
                        text: cleanText
                    });

                    if (saved) {
                        broadcast({
                            type: 'message',
                            message: saved
                        });
                    }
                }
            } catch (error) {
                console.error('Erro ao processar mensagem WebSocket:', error);
            }
        });

        ws.on('close', () => {
            if (ws.username) {
                broadcast({
                    type: 'system',
                    text: `${ws.username} saiu do chat.`
                });
            }
            console.log('Cliente desconectado.');
        });
    });

    return wss;
}

module.exports = setupWebSocket;