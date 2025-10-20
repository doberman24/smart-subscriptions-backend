const mongoose = require("mongoose");
const { SubscriptionModel } = require("./subscription.model");

const userSchema = new mongoose.Schema({
    login: {type: String, required: true, unique: true},
    email: {type: String, required: true},
    password: {type: String, required: true},
    name: {type: String, default: ''},
    avatarUrl: {type: String, default: ''},
    reminders: {type: Boolean, default: false},
    emailReminders: {type: Boolean, default: false},
    smsReminders: {type: Boolean, default: false},
    reminderDaysBefore: {type: Number, default: 3},
    preferredHour: {type: String, default: '10:00'},
    timeZone: {type: String, default: 'UTC'},
    createdAt: {type: Date, required: true, default: Date.now},
    updatedAt: {type: Date, default: null},
    twoFactorAuth: {type: Boolean, default: false},
    lastPasswordChange: {type: Date, default: null},
    resetPasswordToken: {type: String, default: ''},
    resetPasswordExpires: {type: Date, default: null}, 
    analyticsFilters: {
        period: {type: String, default: 'month'},
        category: {type: String, default: 'all'},
    },
    emailVerified: {type: Boolean, default: false},
    lastSendTime: {type: Date, required: true, default: Date.now},
});

const UserModel = mongoose.model('User', userSchema);

const createUser = async (data) => {
    const user = new UserModel(data);
    await user.save();
}

const findUser = async (login) => {
    // if (login.includes('@')){
    //     return await UserModel.findOne({email: login});
    // }
    return await UserModel.findOne({login});
}

const findUserById = async (id) => {
    return await UserModel.findById(id);
}

const updateData = async (id, updateFields) => {
    return await UserModel.findOneAndUpdate(
        {_id: id},
        {$set: updateFields},
        {new: true}
    );
}

const deleteData = async (id) => {
    const objectId = new mongoose.Types.ObjectId(id);
    await UserModel.deleteOne({_id: objectId});
    await SubscriptionModel.deleteMany({userId: objectId});
    // await NotificationModel.deleteMany({id});
    return await UserModel.findById(objectId);
}

module.exports = { createUser, findUser, findUserById, updateData, deleteData };