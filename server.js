const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = process.env.PORT || 3000;

// Create Next.js app
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

// Store rooms and users
const rooms = new Map();

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  });

  // Initialize Socket.IO
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
      credentials: true
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);
    
    let currentRoom = null;
    let currentUser = null;

    // Join room
    socket.on('join-room', (data) => {
      const { roomId, username, userId } = data;
      
      console.log(`User ${username} (${userId}) joining room ${roomId}`);
      
      // Leave current room if in one
      if (currentRoom) {
        socket.leave(currentRoom);
        leaveRoom(currentRoom, socket.id);
      }
      
      // Join new room
      socket.join(roomId);
      currentRoom = roomId;
      currentUser = { id: userId, username, socketId: socket.id, joinedAt: new Date() };
      
      // Create room if it doesn't exist
      if (!rooms.has(roomId)) {
        rooms.set(roomId, { users: new Map() });
      }
      
      const room = rooms.get(roomId);
      room.users.set(socket.id, currentUser);
      
      // Notify existing users in room
      socket.to(roomId).emit('user-joined', {
        userId,
        username,
        socketId: socket.id
      });
      
      // Send current users to new user
      const existingUsers = Array.from(room.users.values())
        .filter(user => user.socketId !== socket.id)
        .map(user => ({
          userId: user.id,
          username: user.username,
          socketId: user.socketId
        }));
      
      socket.emit('room-users', existingUsers);
      
      console.log(`Room ${roomId} now has ${room.users.size} users`);
    });

    // WebRTC signaling
    socket.on('offer', (data) => {
      const { to, offer } = data;
      console.log(`Relaying offer from ${socket.id} to ${to}`);
      socket.to(to).emit('offer', {
        from: socket.id,
        offer
      });
    });

    socket.on('answer', (data) => {
      const { to, answer } = data;
      console.log(`Relaying answer from ${socket.id} to ${to}`);
      socket.to(to).emit('answer', {
        from: socket.id,
        answer
      });
    });

    socket.on('ice-candidate', (data) => {
      const { to, candidate } = data;
      console.log(`Relaying ICE candidate from ${socket.id} to ${to}`);
      socket.to(to).emit('ice-candidate', {
        from: socket.id,
        candidate
      });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
      
      if (currentRoom) {
        leaveRoom(currentRoom, socket.id);
        
        // Notify other users
        socket.to(currentRoom).emit('user-left', {
          socketId: socket.id,
          userId: currentUser?.id,
          username: currentUser?.username
        });
      }
    });

    // Explicit leave room
    socket.on('leave-room', () => {
      if (currentRoom) {
        console.log(`User ${socket.id} leaving room ${currentRoom}`);
        
        socket.leave(currentRoom);
        leaveRoom(currentRoom, socket.id);
        
        // Notify other users
        socket.to(currentRoom).emit('user-left', {
          socketId: socket.id,
          userId: currentUser?.id,
          username: currentUser?.username
        });
        
        currentRoom = null;
        currentUser = null;
      }
    });

    function leaveRoom(roomId, socketId) {
      const room = rooms.get(roomId);
      if (room) {
        room.users.delete(socketId);
        
        // Clean up empty rooms
        if (room.users.size === 0) {
          rooms.delete(roomId);
          console.log(`Deleted empty room: ${roomId}`);
        } else {
          console.log(`Room ${roomId} now has ${room.users.size} users`);
        }
      }
    }
  });

  httpServer
    .once('error', (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`🚀 Server ready on http://localhost:${port}`);
      console.log(`📡 Socket.IO server running on the same port`);
    });
});

module.exports = app;
