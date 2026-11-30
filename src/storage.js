const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const FILE_PATH = path.join(DATA_DIR, 'messages.json');

// Garante que a pasta data e o arquivo messages.json existam
function ensureStorageExists() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(FILE_PATH)) {
        fs.writeFileSync(FILE_PATH, JSON.stringify([], null, 2), 'utf-8');
    }
}

// Lê todas as mensagens salvas no JSON
function getMessages() {
    try {
        ensureStorageExists();
        const rawData = fs.readFileSync(FILE_PATH, 'utf-8');
        return JSON.parse(rawData);
    } catch (error) {
        console.error('Erro ao ler mensagens do arquivo JSON:', error);
        return [];
    }
}

// Salva uma nova mensagem no histórico e retorna o objeto salvo
function saveMessage(message) {
    try {
        const messages = getMessages();
        const newMessage = {
            id: Date.now().toString(),
            user: message.user,
            text: message.text,
            timestamp: new Date().toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit'
            })
        };

        messages.push(newMessage);

        // Mantém as últimas 200 mensagens para o arquivo não crescer indefinidamente
        const trimmedMessages = messages.slice(-200);
        fs.writeFileSync(FILE_PATH, JSON.stringify(trimmedMessages, null, 2), 'utf-8');

        return newMessage;
    } catch (error) {
        console.error('Erro ao salvar mensagem no arquivo JSON:', error);
        return null;
    }
}

module.exports = {
    getMessages,
    saveMessage
};