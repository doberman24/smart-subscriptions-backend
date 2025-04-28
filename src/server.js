require('dotenv').config();
const App = require('./App');
const Routes = require('./routes');

const connectDB = require('./config/db');
connectDB();

const app = new App(
    process.env.PORT || 3001,
    process.env.HOST,
    process.env.CLIENT_URL,
    new Routes()
);

app.listen();