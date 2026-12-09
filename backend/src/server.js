require('dotenv').config();
const http = require('http');
const app = require('./app');
const { initChatSocket } = require('./socket/chat.socket');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
initChatSocket(server);

server.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
