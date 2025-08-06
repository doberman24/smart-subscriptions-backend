const AnalyticsService = require('../services/analytics.service');
const DashboardService = require('../services/dashboard.service');

module.exports = class AnalyticsController {
    constructor() {
        this.analyticsService = new AnalyticsService();
        this.dashboardService = new DashboardService();
    }

    async getAnalyticsData(req, res) {
        const response = await this.analyticsService.getAnalytics(req.body, req.user.id);
        if (response.error) return res.status(404).json(response);
        return res.status(200).json({message: 'Данные получены', summaryData: response}); 
    }

    async getSummaryInfo(req, res) {
        const response = await this.dashboardService.getSummaryData(req.user.id);
        if (response.error) return res.status(404).json(response);
        return res.status(200).json({message: 'Данные получены', summaryData: response});
    }

    async getInfoSubscription(req, res) {
        const response = await this.analyticsService.getDetailsInfo(req.params.id, req.user.id);
        if (response.error) return res.status(404).json(response);
        return res.status(200).json({message: 'Данные получены', details: response});
    }
}