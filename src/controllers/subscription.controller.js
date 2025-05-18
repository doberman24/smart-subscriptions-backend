const SubscriptionService = require('../services/subscription.service');

module.exports = class SubscriptionController {
    constructor() {
        this.subscriptionService = new SubscriptionService();
        this.responce = {message: null, subscriptionsData: {}};
    };

    async addNewSubscription(req, res) {
        if (!Object.values(req.body).every(item => item !== undefined && item !== null && item !== '')) {
            this.responce.message = 'Заполните все поля';
            return res.status(200).json(this.responce);
        }
        const responce = await this.subscriptionService.addSubscription(req.user.id, req.body)
        this.responce.subscriptionsData = responce.subscriptionsData;
        this.responce.message = responce.message;
        return res.status(200).json(this.responce);
    };

    async getSubscriptionsData(req, res) {
        const subscriptions = await this.subscriptionService.getSubscriptions(req.user.id);
        if (subscriptions.error) return res.status(404).json(subscriptions);
        this.responce.subscriptionsData = subscriptions;
        return res.status(200).json(this.responce);
    };

    async deleteSubscriptionData(req, res) {
        const subscriptions = await this.subscriptionService.deleteSub(req.params.id, req.user.id);
        if (subscriptions.error) return res.status(404).json(subscriptions);
        this.responce.subscriptionsData = subscriptions;
        return res.status(200).json(this.responce);
    }
}