const AnalyticsService = require('../services/analytics.service')

module.exports = class AnalyticsController {
    constructor() {
        this.analyticsService = new AnalyticsService();
    }

    async getAnalyticsData(req, res) {
        const response = await this.analyticsService.getAnalytics(req.body, req.user.id);
        return res.status(200).json({message: 'Данные получены', summaryData: response}); 
    }
}