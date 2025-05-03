require('dotenv').config();
const App = require('./App');
const Routes = require('./routes');
const ConnectDB = require('./config/db');

const connectDB = new ConnectDB(process.env);

const app = new App(
    process.env.PORT || 3001,
    process.env.HOST,
    process.env.CLIENT_URL,
    connectDB,
    new Routes()
);

app.listen();