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

            // const userSchema = new mongoose.Schema({
            //     login: String,
            //     paswword: String,
            // })
            // const User = mongoose.model('User', userSchema);

            // const john = new User({login: 'John', password: 'qwerty'});
            // await john.save();
            // const tedd = new User({login: 'Tedd', password: '123456'})
            // await tedd.save(); 

            // const users = await User.find();
            // console.log(users);

        } catch (error) {
            console.error('Database connection failed');
            process.exit(1);
        }
    };
}