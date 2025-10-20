const mongoose = require("mongoose");

const notificationsSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        require: true,
    },
    subscriptionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subscriptions',
        require: true,
    },
    sendDate: {type: Date, default: null},
    sent: {type: Boolean, require: true, default: false},
    createdAt: {type: Date, required: true, default: Date.now},
    type: {type: String, enum: ['subscription_reminder', 'subscription_expired'], require: true},
    channel: {type: [String], default: ['email']},
    templatedId: {type: String, default: 'subscription_renewal'},
    sentAt: {type: Date, default: null},
    attempts: {type: Number, default: 0},
    errorLog: {type: String, default: ''},
});

const NotificationsModel = mongoose.model('Notifications', notificationsSchema);