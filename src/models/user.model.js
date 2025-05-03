const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    login: {type: String, required: true, unique: true},
    email: {type: String, required: true},
    password: {type: String, required: true},
    name: {type: String, default: ''},
    notifyEnabled: {type: Boolean, default: false},
    createdAt: {type: Date, required: true, default: Date.now},
    updatedAt: {type: Date, default: null},
    twoFactorEnabled: {type: Boolean, default: false},
    lastPasswordChange: {type: Date, default: null},
});

const UserModel = mongoose.model('User', userSchema);

const createUser = async (data) => {
    const user = new UserModel(data);
    await user.save();
}

const findUser = async (login) => {
    if (login.includes('@')){
        return await UserModel.findOne({email: login});
    }
    return await UserModel.findOne({login});
}

module.exports = { createUser, findUser };