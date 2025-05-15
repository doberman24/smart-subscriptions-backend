const SubscriptionController = require('../controllers/subscription.controller');
const authMiddleware = require('../middlewares/auth.middleware');

module.exports = class SubscriptionRoutes {
    constructor(router) {
        this.router = router;
        this.subscriptionController = new SubscriptionController();
    };

    initRoute() {
        this.router.post('/subscriptions', authMiddleware, this.subscriptionController.addNewSubscription.bind(this.subscriptionController));
    }
}