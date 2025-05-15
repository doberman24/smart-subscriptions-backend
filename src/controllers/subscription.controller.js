const SubscriptionService = require('../services/subscription.service');

module.exports = class SubscriptionController {
    constructor() {
        this.subscriptionService = new SubscriptionService();
    };

    async addNewSubscription(req, res) {
        if (!Object.values(req.body).every(item => item)) {
            return res.status(401).json({error: 'Заполните все поля'});
        }
        const responce = await this.subscriptionService.addSubscription(req.user.id, req.body)
        console.log(responce);
        return res.json(responce);
    }
}