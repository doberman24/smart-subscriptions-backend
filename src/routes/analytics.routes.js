const AnalyticsController = require('../controllers/analytics.controller');
const authMiddleware = require('../middlewares/auth.middleware');

module.exports = class AnalyticsRoutes {
    constructor(router) {
        this.router = router;
        this.analyticsController = new AnalyticsController();
    }

    initRoute() {
        this.router.post('/analytics', authMiddleware, this.analyticsController.getAnalyticsData.bind(this.analyticsController));
    }
}