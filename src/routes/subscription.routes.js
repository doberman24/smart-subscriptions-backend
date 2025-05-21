const SubscriptionController = require('../controllers/subscription.controller');
const authMiddleware = require('../middlewares/auth.middleware');

module.exports = class SubscriptionRoutes {
    constructor(router) {
        this.router = router;
        this.subscriptionController = new SubscriptionController();
    };

    initRoute() {
        this.router.post('/subscriptions', authMiddleware, this.subscriptionController.addNewSubscription.bind(this.subscriptionController));
        this.router.get('/subscriptions', authMiddleware, this.subscriptionController.getSubscriptionsData.bind(this.subscriptionController));
        this.router.delete('/subscriptions/:id', authMiddleware, this.subscriptionController.deleteSubscriptionData.bind(this.subscriptionController));
        this.router.put('/subscriptions/:id', authMiddleware, this.subscriptionController.updateSubscriptionData.bind(this.subscriptionController));
    }
}