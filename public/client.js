const loginScreen = document.getElementById('login-screen');
const chatScreen = document.getElementById('chat-screen');
const loginForm = document.getElementById('login-form');
const usernameInput = document.getElementById('username-input');
const currentUserLabel = document.getElementById('current-user-label');
const connectionStatus = document.getElementById('connection-status');
const statusText = document.getElementById('status-text');
const messagesContainer = document.getElementById('messages-container');
const messageForm = document.getElementById('message-form');
const messageInput = document.getElementById('message-input');

let currentUser = '';
let socket = null;

// Efeito Spotlight Card (React Bits) acompanhando o cursor
document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    });
});

// Efeito Decrypted Text (React Bits) para textos de status/sistema
function decryptText(element, finalText, speed = 22) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*';
    let iteration = 0;
    const interval = setInterval(() => {
        element.textContent = finalText
            .split('')
            .map((char, index) => {
                if (char === ' ') return ' ';
                if (index < iteration) return finalText[index];
                return chars[Math.floor(Math.random() * chars.length)];
            })
            .join('');

        if (iteration >= finalText.length) {
            clearInterval(interval);
        }
        iteration += 1 / 2;
    }, speed);
}

// Conecta ao servidor WebSocket
function connectWebSocket() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    socket = new WebSocket(`${protocol}//${window.location.host}`);

    socket.addEventListener('open', () => {
        connectionStatus.className = 'status online';
        decryptText(statusText, 'WS_ONLINE');

        socket.send(JSON.stringify({
            type: 'join',
            user: currentUser
        }));
    });

    socket.addEventListener('message', (event) => {
        const data = JSON.parse(event.data);

        if (data.type === 'history') {
            messagesContainer.innerHTML = '';
            data.messages.forEach((msg) => renderMessage(msg));
            return;
        }

        if (data.type === 'message') {
            renderMessage(data.message);
            return;
        }

        if (data.type === 'system') {
            renderSystemMessage(data.text);
        }
    });

    socket.addEventListener('close', () => {
        connectionStatus.className = 'status offline';
        decryptText(statusText, 'WS_OFFLINE');
    });
}

function renderMessage(msg) {
    const isOwn = msg.user === currentUser;
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${isOwn ? 'own' : 'other'}`;

    const metaDiv = document.createElement('div');
    metaDiv.className = 'message-meta';

    const userStrong = document.createElement('strong');
    userStrong.textContent = isOwn ? `@${currentUser} (você)` : `@${msg.user}`;

    const timeSpan = document.createElement('span');
    timeSpan.textContent = msg.timestamp || '';

    metaDiv.appendChild(userStrong);
    metaDiv.appendChild(timeSpan);

    const textDiv = document.createElement('div');
    textDiv.textContent = msg.text;

    msgDiv.appendChild(metaDiv);
    msgDiv.appendChild(textDiv);

    messagesContainer.appendChild(msgDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function renderSystemMessage(text) {
    const sysDiv = document.createElement('div');
    sysDiv.className = 'system-message';
    messagesContainer.appendChild(sysDiv);
    decryptText(sysDiv, `[SYS] ${text}`, 18);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = usernameInput.value.trim();
    if (!name) return;

    currentUser = name;
    currentUserLabel.textContent = `operador: @${currentUser}`;
    loginScreen.classList.add('hidden');
    chatScreen.classList.remove('hidden');

    connectWebSocket();
    messageInput.focus();
});

messageForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = messageInput.value.trim();
    if (!text || !socket || socket.readyState !== WebSocket.OPEN) return;

    socket.send(JSON.stringify({
        type: 'message',
        user: currentUser,
        text: text
    }));

    messageInput.value = '';
    messageInput.focus();
});