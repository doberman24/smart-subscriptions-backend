const { getSubscriptionsList } = require("../models/subscription.model");
const { findUserById, updateData } = require("../models/user.model");

module.exports = class AnalyticsService {

    async getAnalytics(filters, userId) {
        let user = {};
        if (filters) {
            user = await updateData(userId, {analyticsFilters: {...filters}});
        } else {
            user = await findUserById(userId);
        }
        const subscriptions = await getSubscriptionsList(userId);
        this.calculateOverview(subscriptions);

        return this.setStructureAnalytics(user);
    };


    calculateOverview (subscriptions) {
        console.log(subscriptions); 
    }

    setStructureAnalytics (data) {
        const stuctureData = {
            filters: data.analyticsFilters,
        }
        return stuctureData
    };

}