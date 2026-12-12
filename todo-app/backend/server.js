require('dotenv').config();
if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required');
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());
app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/teams', require('./routes/teamRoutes'));
app.use('/api', require('./routes/projectRoutes'));
app.use('/api', require('./routes/taskRoutes'));
app.use('/api', require('./routes/commentRoutes'));
app.use((err, req, res, next) => {
  console.error(err.message);
  const status = err.code === 11000 ? 409 : err.name === 'ValidationError' || err.name === 'CastError' ? 400 : (err.status || 500);
  res.status(status).json({ message: err.message || 'Server error' });
});

const PORT = process.env.PORT || 5000;
connectDB().then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)));
