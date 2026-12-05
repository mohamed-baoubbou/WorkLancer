const { Server } = require("socket.io");
const express = require("express");
const http = require("http");

const app = express();
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

// Endpoint for Laravel to trigger notifications
app.post("/emit-notification", (req, res) => {
  const { userId, notification } = req.body;
  console.log(`Received notification for user ${userId}:`, notification?.type);
  
  if (userId && notification) {
    // Emit to the user's specific room
    io.to(`user_${userId}`).emit("new_notification", notification);
    return res.status(200).json({ success: true });
  }
  
  return res.status(400).json({ error: "Missing userId or notification" });
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // User joins their own private room for notifications
  socket.on("join_user_room", (userId) => {
    console.log(`User ${userId} joined their notification room: user_${userId}`);
    socket.join(`user_${userId}`);
  });

  // join room (conversation)
  socket.on("join_room", (roomId) => {
    socket.join(roomId);
  });

  // send message
  socket.on("send_message", (data) => {
    io.to(data.roomId).emit("receive_message", data);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

server.listen(3001, () => {
  console.log("Socket.IO server running on port 3001");
});