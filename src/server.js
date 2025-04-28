require('dotenv').config();
const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
const Routes = require('./routes');
connectDB();


const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST;

const server = express();
server.use(cors());

server.use('/api', new Routes().router);


server.listen(PORT, HOST, err => {
    err ? console.log(err) : console.log(`Listen port ${PORT}`);
});