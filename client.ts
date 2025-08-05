import { io } from 'socket.io-client';

const socket = io('http://localhost:3000');

socket.on('connect', () => {
  console.log('✅ Conectado al servidor Socket.IO');

  // Enviar ubicación cada 5 segundos
  setInterval(() => {
    const data = {
      unitId: 'bus-001',
      lat: -12.0464 + Math.random() * 0.01,
      lng: -77.0428 + Math.random() * 0.01,
    };

    console.log('📤 Enviando ubicación:', data);
    socket.emit('send-location', data);
  }, 5000);
});

// Escuchar ubicaciones de otros (opcional)
socket.on('location', (data) => {
  console.log('📥 Nueva ubicación recibida del servidor:', data);
});
