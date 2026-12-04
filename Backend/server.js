import http from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import app from './src/app.js';
import { initLocationSocket } from './src/realtime/location.socket.js';

dotenv.config();

// Sin JWT_SECRET cualquiera podría falsificar sesiones: no arrancar
if (!process.env.JWT_SECRET) {
  console.error('Falta la variable de entorno JWT_SECRET. Configúrala en .env o en el hosting.');
  process.exit(1);
}

const PORT = process.env.PORT || 3000;

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
initLocationSocket(io);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`==================================================`);
  console.log(`🚀 Servidor de OnlyBus corriendo en puerto ${PORT}`);
  console.log(`==================================================`);
});