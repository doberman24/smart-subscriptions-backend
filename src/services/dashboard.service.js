const AnalyticsService = require("./analytics.service")

module.exports = class DashboardService {

    constructor() {
        this.analyticsService = new AnalyticsService();
    }

    async getSummaryData(userId) {
        return {user: userId};
    }
}