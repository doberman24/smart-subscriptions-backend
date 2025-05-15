const {createSubscription, getSubscriptionsList} = require('../models/subscription.model');

module.exports = class SubscriptionService {
    constructor() {
        this.subscriptionsData = [];
    };
    
    async addSubscription(id, data) {
        data.userId = id;
        await createSubscription(data);
        this.subscriptionsData = await getSubscriptionsList(data.userId);
        return this.subscriptionsData;
    }
}