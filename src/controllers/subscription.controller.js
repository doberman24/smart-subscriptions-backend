const SubscriptionService = require('../services/subscription.service');

module.exports = class SubscriptionController {
    constructor() {
        this.subscriptionService = new SubscriptionService();
        this.responce = {message: null, subscriptionsData: {}};
    };

    async addNewSubscription(req, res) {
        if (!Object.values(req.body).every(item => item !== undefined && item !== null && item !== '')) {
            const subscriptions = await this.subscriptionService.getSubscriptions(req.user.id);
            return res.status(200).json({message: 'Заполните все поля формы', subscriptionsData: subscriptions});
        }
        const responce = await this.subscriptionService.addSubscription(req.user.id, req.body);
        return res.status(200).json({message: responce.message, subscriptionsData: responce.subscriptionsData});
    };

    async getSubscriptionsData(req, res) {
        const subscriptions = await this.subscriptionService.getSubscriptions(req.user.id);
        if (subscriptions.error) return res.status(404).json(subscriptions);
        return res.status(200).json({subscriptionsData: subscriptions});
    };

    async updateSubscriptionData(req, res) {
        const subscriptions = await this.subscriptionService.getSubscriptions(req.user.id);
        if (!Object.values(req.body).every(item => item !== undefined && item !== null && item !== '')) {
            return res.status(200).json({message: 'Заполните все поля', subscriptionsData: subscriptions});
        }
        const oldSub = await this.subscriptionService.getOneSub(req.params.id, req.user.id);
        const {id: newId, ...newData} = req.body;
        const {id: oldId, ...oldData} = oldSub[0];
        oldData.nextPaymentDate = new Date(oldData.nextPaymentDate).toISOString().slice(0, 10);
        oldData.paidDate = new Date(oldData.paidDate).toISOString().slice(0, 10);
        if (Object.entries(oldData).every(([key, value]) => value == newData[key])) {
            return res.status(200).json({message: 'Изменения не вносились. Сохранять нечего.', subscriptionsData: subscriptions});
        };
        const responce = await this.subscriptionService.updateSub(req.body.id, req.user.id, newData);
        if (responce.error) return res.status(404).json(responce);
        return res.status(200).json({message: 'Изменения сохранены.', subscriptionsData: responce});
    };

    async deleteSubscriptionData(req, res) {
        const subscriptions = await this.subscriptionService.deleteSub(req.params.id, req.user.id);
        if (subscriptions.error) return res.status(404).json(subscriptions);
        return res.status(200).json({subscriptionsData: subscriptions});
    };
}