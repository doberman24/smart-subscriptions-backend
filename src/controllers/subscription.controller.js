const SubscriptionService = require('../services/subscription.service');

module.exports = class SubscriptionController {
    constructor() {
        this.subscriptionService = new SubscriptionService();
        this.responce = {message: null, subscriptionsData: {}};
    };

    async addNewSubscription(req, res) {
        const subscriptions = await this.subscriptionService.getSubscriptions(req.user.id);
        if (!Object.values(req.body).every(item => item !== undefined && item !== null && item !== '')) {
            return res.status(200).json({message: 'Заполните все поля формы', subscriptionsData: subscriptions});
        }

        if (req.user.id === '6829dfc497c95a1f216e566d') 
            return res.status(200).json({message: 'В демонстрационном режиме нельзя вносить изменения.', subscriptionsData: subscriptions});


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

        if (req.user.id === '6829dfc497c95a1f216e566d') 
            return res.status(200).json({message: 'В демонстрационном режиме нельзя вносить изменения.', subscriptionsData: subscriptions});

        const responce = await this.subscriptionService.updateSub(req.body.id, req.user.id, req.body);
        if (!responce) {
            return res.status(200).json({message: 'Изменения не вносились. Сохранять нечего.', subscriptionsData: subscriptions});
        };
        if (responce.error) return res.status(404).json(responce);
        return res.status(200).json({message: 'Изменения сохранены.', subscriptionsData: responce});
    };

    async deleteSubscriptionData(req, res) {
        if (req.user.id === '6829dfc497c95a1f216e566d') 
            return res.status(200).json(
                {
                    message: 'В демонстрационном режиме нельзя вносить изменения.', 
                    subscriptionsData: await this.subscriptionService.getSubscriptions(req.user.id)
                });
        const subscriptions = await this.subscriptionService.deleteSub(req.params.id, req.user.id);
        if (subscriptions.error) return res.status(404).json(subscriptions);
        return res.status(200).json({message: 'Подписка удалена.', subscriptionsData: subscriptions});
    };
}