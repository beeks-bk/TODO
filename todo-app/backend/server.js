// Starts the Express server and connects it to MongoDB.

require('dns').setServers(['8.8.8.8', '8.8.4.4']);
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const taskRoutes = require('./routes/taskRoutes');

const app = express();

app.use(cors());         // allow requests from the React app
app.use(express.json()); // read JSON sent by the React app

app.use('/api/tasks', taskRoutes);

// If something fails in a route, send the error message back to the React app.
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(400).json({ message: err.message });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
