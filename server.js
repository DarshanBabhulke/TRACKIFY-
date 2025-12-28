require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const http = require('http');
const socketIo = require('socket.io');
const connectDB = require('./config/db');
const cookieParser = require('cookie-parser');
const errorHandler = require('./middleware/error');

// Import routes
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const cabRoutes = require('./routes/cab.routes');
const bookingRoutes = require('./routes/booking.routes');
const paymentRoutes = require('./routes/payment.routes');
const chatRoutes = require('./routes/chat.routes');

// Initialize Express app
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Connect to MongoDB
connectDB();

// Set up middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(morgan('dev'));

// Serve static files from the .vscode directory
app.use(express.static(path.join(__dirname, '.vscode')));

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/cabs', cabRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/chat', chatRoutes);

// Serve HTML files
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '.vscode', 'index.html'));
});

app.get('/cab', (req, res) => {
  res.sendFile(path.join(__dirname, '.vscode', 'Cab.html'));
});

app.get('/contact', (req, res) => {
  res.sendFile(path.join(__dirname, '.vscode', 'contact.html'));
});

app.get('/booking/:id', (req, res) => {
  res.sendFile(path.join(__dirname, '.vscode', 'booking.html'));
});

app.get('/invoice/:id', (req, res) => {
  res.sendFile(path.join(__dirname, '.vscode', 'invoice.html'));
});

// 404 middleware
app.use((req, res, next) => {
  const error = new Error('Not Found');
  error.statusCode = 404;
  next(error);
});

// Custom error handling middleware
app.use(errorHandler);

// Socket.io for real-time communication
io.on('connection', (socket) => {
  console.log('New client connected');
  
  // Live location updates for cab tracking
  socket.on('trackCab', (data) => {
    socket.join(data.bookingId);
  });
  
  socket.on('updateCabLocation', (data) => {
    io.to(data.bookingId).emit('cabLocation', {
      lat: data.lat,
      lng: data.lng,
      bookingId: data.bookingId
    });
  });
  
  // Chat functionality
  socket.on('joinChat', (data) => {
    socket.join(data.userId);
  });
  
  socket.on('sendMessage', (data) => {
    io.to(data.recipientId).emit('receiveMessage', {
      senderId: data.senderId,
      recipientId: data.recipientId,
      message: data.message,
      timestamp: new Date()
    });
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}); 