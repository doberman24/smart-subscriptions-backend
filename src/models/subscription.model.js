const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        require: true,
    },
    name: {type: String, require: true},
    amount: {type: Number, required: true, default: 0},
    nextPaymentDate: {type: Date, required: true, default: null},
    recurrence: {type: String, require: true},
    category: {type: String, require: true},
    activityStatus: {type: Boolean, default: true},
    paidStatus: {type: Boolean, default: true},
    currency: {type: String, default: ''},
    paymentMethod: {type: String, default: ''},
    createdAt: {type: Date, required: true, default: Date.now},
});

const SubscriptionModel = mongoose.model('Subscription', subscriptionSchema);

const createSubscription = async (data) => {
    const subscription = new SubscriptionModel(data);
    await subscription.save();
};

const getSubscriptionsList = async (id) => {
    return await SubscriptionModel.find({userId: id});
};

const getOneSubscription = async (idCard, idUser) => {
    const objectCardId = new mongoose.Types.ObjectId(idCard);
    const objectUserId = new mongoose.Types.ObjectId(idUser);
    return await SubscriptionModel.findOne({_id: objectCardId, userId: objectUserId});
};


const updateSubscription = async (idCard, idUser, updateFields) => {
    const objectCardId = new mongoose.Types.ObjectId(idCard);
    const objectUserId = new mongoose.Types.ObjectId(idUser);
    await SubscriptionModel.findOneAndUpdate(
        {_id: objectCardId, userId: objectUserId},
        {$set: updateFields},
        {new: true}
    );
    return await SubscriptionModel.find({userId: objectUserId});
}

const deleteSubscription = async (idCard, idUser) => {
    const objectCardId = new mongoose.Types.ObjectId(idCard);
    const objectUserId = new mongoose.Types.ObjectId(idUser);
    await SubscriptionModel.deleteOne({_id: objectCardId});
    return await SubscriptionModel.find({userId: objectUserId});
}

module.exports = {
    SubscriptionModel, 
    createSubscription, 
    getSubscriptionsList, 
    getOneSubscription,
    updateSubscription,
    deleteSubscription,
};