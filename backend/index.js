require('dotenv').config();

//starts express and connects to mongodb
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');
const progressRoutes = require('./routes/progressRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

// Register all Mongoose models up front so cross-model `ref` populate calls
// (e.g. User.enrolledCourses -> Course) work regardless of require order.
require('./models/User');
require('./models/Course');
require('./models/Progress');
require('./models/Message');

connectDB();

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/uploads', uploadRoutes);
// Phase 4 will add: app.use('/api/messages', ...) alongside Socket.io

app.get('/api/health', (req, res) => res.status(200).json({ status: 'ok' }));

// Catch-all error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
