const { getSubscriptionsList, getFilterSubscriptions } = require("../models/subscription.model");
const { findUserById, updateData } = require("../models/user.model");

module.exports = class AnalyticsService {

    constructor() {
        this.periodFilter = {
            month: 1,
            threeMonth: 3,
            halfYear: 6,
            year: 12,
        };
    }

    async getAnalytics(filters, userId) {
        let user = {};
        if (filters) {
            user = await updateData(userId, {analyticsFilters: {...filters}});
        } else {
            user = await findUserById(userId);
        }

        const subscriptions = await this.setSortSubscriptions(userId, user.analyticsFilters);
        const overview = this.calculateOverview(subscriptions, user.analyticsFilters);

        return this.setStructureAnalytics({filters: user.analyticsFilters, subscriptions, overview});
    };

    async setSortSubscriptions(userId, filters) {
        const period = filters.period !== 'all' ? this.periodFilter[filters.period] : null;
        const category = filters.category !== 'all' ? filters.category : null;
        let sortSubscriptions = await getFilterSubscriptions(category, period, userId); 
        if (filters.period === 'all' && filters.category === 'all') {
            sortSubscriptions = await getSubscriptionsList(userId);
        }

        return sortSubscriptions;
    }

    getSumPayments(sortSubscriptions, {period}) {
        let mainSum = 0;
        sortSubscriptions.forEach(subscription => {
            let sum = 0;
            subscription.paidHistory.forEach(element => {
                const lastDay = new Date();
                if(element.datePayment >= lastDay.setMonth(lastDay.getMonth() - this.periodFilter[period] || period === 'all')) {
                    sum += element.amountPayment;
                }
            });
            mainSum += sum;
        });
        return mainSum;
    }


    calculateOverview (subscriptions, filters) {
        const activeSub = subscriptions.filter(sub => sub.activityStatus).length;
        const totalPayments = this.getSumPayments(subscriptions, filters);
        return { activeSub, totalPayments };
    }

    setStructureAnalytics ({filters, subscriptions, overview}) {
        const structureData = {
            filters,
            subscriptions, 
            overview,
        }
        return structureData;
    };

}