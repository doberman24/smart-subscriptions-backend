const AnalyticsController = require('../controllers/analytics.controller');
const authMiddleware = require('../middlewares/auth.middleware');

module.exports = class AnalyticsRoutes {
    constructor(router) {
        this.router = router;
        this.analyticsController = new AnalyticsController();
    }

    initRoute() {
        this.router.post('/analytics', authMiddleware, this.analyticsController.getAnalyticsData.bind(this.analyticsController));
        this.router.get('/dashboard', authMiddleware, this.analyticsController.getSummaryInfo.bind(this.analyticsController));
        this.router.get('/analytics/:id', authMiddleware, this.analyticsController.getInfoSubscription.bind(this.analyticsController));
    }
}