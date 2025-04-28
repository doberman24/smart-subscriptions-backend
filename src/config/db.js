const mongoose = require('mongoose');

const {db_user, db_pass, db_host, db} = process.env;

const pass = encodeURIComponent(db_pass);

const connectDB = async () => {
    try {
        mongoose.connect(`mongodb://${db_user}:${pass}@${db_host}:27017/${db}`);
        console.log('MongoDB connection ok');
    } catch (error) {
        console.error('Error MongoDB connection');
        process.exit(1);
    }
}

module.exports = connectDB;