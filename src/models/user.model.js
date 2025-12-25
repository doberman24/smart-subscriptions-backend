const mongoose = require("mongoose");
const { SubscriptionModel } = require("./subscription.model");

const userSchema = new mongoose.Schema({
    login: {type: String, required: true, unique: true},
    email: {type: String, required: true},
    password: {type: String, required: true},
    name: {type: String, default: ''},
    avatarUrl: {type: String, default: ''},
    reminders: {type: Boolean, default: false},
    emailReminders: {type: Boolean, default: true},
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
    role: {type: String, default: 'user', enum: ['user', 'admin']},
});

userSchema.index({ role: 1 });

const UserModel = mongoose.model('User', userSchema);

const createUser = async (data) => {
    const user = new UserModel(data);
    await user.save();
}

const getUsersList = async () => {
    return await UserModel.find().select('_id login').lean();
}

const findUser = async (login) => {
    return await UserModel.findOne({login});
}

const findUserById = async (id, admin = null) => {
    if(admin) return await UserModel.findById(id).select('-password -resetPasswordToken -resetPasswordExpires -analyticsFilters -__v').lean();
    return await UserModel.findById(id);
}

const updateData = async (id, updateFields) => {
    if (updateFields.role !== undefined) {
        const user = await findUserById(id);
        if (user.role !== 'admin') {
            delete updateFields.role;
        }
    }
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
    return await UserModel.findById(objectId);
}

const updateDataAdmin = async (id, updateFields) => {
    return await UserModel.findOneAndUpdate(
        {_id: id},
        {$set: updateFields},
        {new: true}
    ).select('-password -resetPasswordToken -resetPasswordExpires -analyticsFilters -__v').lean();
}

module.exports = { createUser, findUser, getUsersList, findUserById, updateData, deleteData, updateDataAdmin };