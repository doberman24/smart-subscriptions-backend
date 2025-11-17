const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        require: true,
    },
    name: {type: String, required: true},
    amount: {type: Number, required: true, default: 0},
    nextPaymentDate: {type: Date, required: true, default: null},
    recurrence: {type: String, required: true},
    category: {type: String, required: true},
    activityStatus: {type: Boolean, default: true},
    paidStatus: {type: Boolean, default: true},
    paidDate: {type: Date, default: Date.now},
    paidHistory: [
        {
            datePayment: {type: Date, default: Date.now},
            amountPayment: {type: Number, default: 0},
        }
    ],
    currency: {type: String, default: ''},
    paymentMethod: {type: String, default: ''},
    createdAt: {type: Date, required: true, default: Date.now},
});

const SubscriptionModel = mongoose.model('Subscription', subscriptionSchema);

const createSubscription = async (data) => {
    const subscription = new SubscriptionModel(data);
    await subscription.save();
    return subscription;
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
    const {paidHistory, ...correctFields} = updateFields;
    const query = {$set: {...correctFields}};
    if (paidHistory) {
        query.$push = {
            paidHistory: {
                    datePayment: updateFields.paidDate,
                    amountPayment: updateFields.amount,
                }
        }
    }
    return await SubscriptionModel.findOneAndUpdate(
        {_id: objectCardId, userId: objectUserId},
        query,            
        {new: true}
    );
}

const deleteSubscription = async (idCard, idUser) => {
    const objectCardId = new mongoose.Types.ObjectId(idCard);
    const objectUserId = new mongoose.Types.ObjectId(idUser);
    await SubscriptionModel.deleteOne({_id: objectCardId});
    return await SubscriptionModel.find({userId: objectUserId});
}

const getFilterSubscriptions = async (category, period, idUser) => {
    const query =  { userId: idUser };
    if (category) query.category = category;
    if (period) {
        const lastDay = new Date();
        lastDay.setMonth(lastDay.getMonth() - period);
        query.paidHistory = {
            $elemMatch: {
                datePayment: {$gte: lastDay}
            }
        };
    }
    return await SubscriptionModel.find(query);
}

module.exports = {
    SubscriptionModel, 
    createSubscription, 
    getSubscriptionsList, 
    getOneSubscription,
    updateSubscription,
    deleteSubscription,
    getFilterSubscriptions,
};