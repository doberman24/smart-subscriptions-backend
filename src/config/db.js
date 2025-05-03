const mongoose = require('mongoose');

module.exports = class ConnectDB {
    constructor({db_user, db_pass, db_host, db}) {
        this.user = db_user;
        this.pass = encodeURIComponent(db_pass);
        this.host = db_host;
        this.db = db;
    }
    
    connect = async () => {
        try {
            await mongoose.connect(`mongodb://${this.user}:${this.pass}@${this.host}:27017/${this.db}`);
            console.log('Database connection succesfull');
        } catch (error) {
            console.error('Database connection failed');
            process.exit(1);
        }
    };
}