require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const cors = require('cors');
const authRouter = require('./router/user');
const distanceRouter = require('./router/getdistance');
const requestRouter = require('./router/request');

const app = express();
const port = process.env.PORT || 8000;

connectDB();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/requests', requestRouter);
app.use('/api/calculate', distanceRouter);

app.get('/', (req, res) => {
  res.json({ message: 'Elderly Nursing & Healthcare API is running' });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
