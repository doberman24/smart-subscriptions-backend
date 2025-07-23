const { getSubscriptionsList, getFilterSubscriptions } = require("../models/subscription.model");
const { findUserById, updateData } = require("../models/user.model");
const SubscriptionService = require("./subscription.service");

module.exports = class AnalyticsService {

    constructor() {
        this.periodFilter = {
            month: 1,
            threeMonth: 3,
            halfYear: 6,
            year: 12,
        };
        this.subscriptionService = new SubscriptionService();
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
        const topSubscriptions = this.getMaxPaidSub(subscriptions);
        const recurringPayments = await this.getRecurringSub(await getSubscriptionsList(userId));

        return this.setStructureAnalytics({filters: user.analyticsFilters, topSubscriptions, recurringPayments, overview});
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

    calculateOverview(sortSubscriptions, {period}) {
        let mainSum = 0;
        let minDate = new Date();
        const numPeriod = this.periodFilter[period];
        sortSubscriptions.forEach(subscription => {
            let sum = 0;
            subscription.paidHistory.forEach(element => {
                const lastDay = new Date();
                lastDay.setMonth(lastDay.getMonth() - numPeriod);
                if(element.datePayment >= lastDay || period === 'all') {
                    sum += element.amountPayment;
                    if (element.datePayment < minDate) {
                        minDate = element.datePayment;
                    }
                }
            });
            mainSum += sum;
        });

        const totalMonth = (new Date().getFullYear() - minDate.getFullYear()) * 12 + (new Date().getMonth() - minDate.getMonth());
        const average = period !== 'all' ? mainSum / numPeriod : totalMonth > 0 ? mainSum / totalMonth : 0;
        const activeSub = sortSubscriptions.filter(sub => sub.activityStatus).length;

        return { activeSub, totalPayments: mainSum, averageMonth: Math.ceil(average) };
    }

    getMaxPaidSub(sortSubscriptions) {
        const sortSubAmount = sortSubscriptions.sort((a, b) => b.amount - a.amount);
        return sortSubAmount.slice(0, 5);
    }

    async getRecurringSub(subscriptions) {
        let sortSubPayment = subscriptions.sort((a, b) => a.nextPaymentDate - b.nextPaymentDate);
        sortSubPayment = await this.subscriptionService.setStructureSubscription(sortSubPayment);
        const withoutCategoryAmount = sortSubPayment.map(({category, amount, ...sub}) => sub)
        return withoutCategoryAmount.slice(0, 5);
    }

    async setStructureAnalytics ({filters, topSubscriptions, recurringPayments, overview}) {
        const structureData = {
            filters,
            topSubscriptions: await this.subscriptionService.setStructureSubscription(topSubscriptions), 
            recurringPayments,
            overview,
        }
        return structureData;
    };

}