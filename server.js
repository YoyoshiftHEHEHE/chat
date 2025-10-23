// Simple Express + Socket.IO server for the chat app
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Serve static UI from Public folder
app.use(express.static('Public'));

// In-memory message history per room (limited)
const ROOM_HISTORY_LIMIT = 200;
const roomsHistory = {}; // { roomName: [ { user, text, ts } ] }

io.on('connection', (socket) => {
  // join event: { room, user }
  socket.on('join', ({ room = 'general', user = 'Anonymous' } = {}) => {
    socket.join(room);
    socket.data.user = user;
    socket.data.room = room;

    // ensure history array exists
    if (!roomsHistory[room]) roomsHistory[room] = [];

    // send existing history to the joining client
    socket.emit('history', roomsHistory[room]);

    // notify others
    socket.to(room).emit('system', {
      text: `${user} joined ${room}`,
      ts: Date.now(),
    });
  });

  // message event: { room, user, text }
  socket.on('message', ({ room = socket.data.room, user = socket.data.user, text } = {}) => {
    if (!room || !text) return;
    const msg = { user, text, ts: Date.now() };

    // save to history
    roomsHistory[room] = roomsHistory[room] || [];
    roomsHistory[room].push(msg);
    if (roomsHistory[room].length > ROOM_HISTORY_LIMIT) {
      roomsHistory[room].shift();
    }

    // broadcast to room
    io.to(room).emit('message', msg);
  });

  // typing event: { room, user }
  socket.on('typing', ({ room = socket.data.room, user = socket.data.user } = {}) => {
    if (!room || !user) return;
    socket.to(room).emit('typing', { user });
  });

  socket.on('disconnect', () => {
    const { user, room } = socket.data;
    if (user && room) {
      socket.to(room).emit('system', {
        text: `${user} left ${room}`,
        ts: Date.now(),
      });
    }
  });
});

server.listen(PORT, () => {
  console.log(`Chat server running on http://localhost:${PORT}`);
});