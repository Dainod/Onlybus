let io = null;

export function initLocationSocket(socketServer) {
  io = socketServer;

  io.on('connection', (socket) => {
    // la app se suscribe a la ruta que el usuario seleccionó
    socket.on('route:subscribe', (routeId) => socket.join(`route:${routeId}`));
    socket.on('route:unsubscribe', (routeId) => socket.leave(`route:${routeId}`));
  });
}

// Reparte la posición a todos los que miran alguna de esas rutas
export function emitBusLocation(routeIds, payload) {
  if (!io) return;
  routeIds.forEach((routeId) => {
    io.to(`route:${routeId}`).emit('bus:location', payload);
  });
}