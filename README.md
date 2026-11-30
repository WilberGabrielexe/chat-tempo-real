# NET-CHAT // Sistema de Chat em Tempo Real com Node.js e WebSockets

Aplicação web de chat em tempo real desenvolvida em **Node.js**, utilizando **WebSockets (`ws`)** para comunicação bidirecional instantânea entre múltiplos clientes, servidor HTTP com **Express** para entrega da interface e persistência de histórico em arquivo **JSON**.

## Funcionalidades

- **Comunicação em Tempo Real:** Troca instantânea de mensagens entre múltiplos usuários conectados simultaneamente via WebSockets.
- **Notificações de Sessão:** Avisos automáticos na sala quando um usuário entra ou sai do chat.
- **Persistência em JSON:** Todas as mensagens são salvas automaticamente em `data/messages.json` e carregadas sempre que um novo cliente se conecta.
- **Interface Responsiva:** Estética inspirada em terminais de TI/NOC com status de conexão em tempo real.

## Estrutura do Projeto

```text
chat-tempo-real/
├── data/
│   └── messages.json      # Arquivo gerado automaticamente com o histórico de mensagens
├── public/
│   ├── index.html         # Interface do usuário (tela de identificação e sala de chat)
│   ├── style.css          # Estilização e animações da interface
│   └── client.js          # Lógica WebSocket no navegador
├── src/
│   ├── storage.js         # Módulo responsável pela leitura e gravação no arquivo JSON
│   └── websocket.js       # Módulo de gerenciamento de conexões e broadcast WebSocket
├── .gitignore
├── package.json
├── README.md
└── server.js              # Servidor HTTP principal