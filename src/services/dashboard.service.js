const { getSubscriptionsList, getFilterSubscriptions } = require("../models/subscription.model");
const AnalyticsService = require("./analytics.service");
const SubscriptionService = require("./subscription.service");

module.exports = class DashboardService {

    constructor() {
        this.analyticsService = new AnalyticsService();
        this.subscriptionService = new SubscriptionService();
    }

    async getSummaryData(userId) {
        try {
            if (!userId) {
                return {error: 'Ошибка. Некорректный ID пользователя'};
            }
            const subscriptions = await getSubscriptionsList(userId);
            const {topLatestSubscriptions} = this.getLastPaidSubscriptions(await this.subscriptionService.setStructureSubscription(subscriptions));
            const overview = this.calculateOverview(subscriptions);
            const categoryBreakdown = this.analyticsService.categoryHistoruPayment(subscriptions, {period: 'all'}).sumCategoryPayment;
            const activeBreakdown = [
                {category: 'active', amount: overview.activeSub},
                {category: 'deactive', amount: overview.deactiveSub}
            ]
            return {topLatestSubscriptions, overview, categoryBreakdown, activeBreakdown};
        } catch (error) {
            console.error(error.message);
            return {error: 'Ошибка доступа к данным пользователя'};
        }
    }

    getLastPaidSubscriptions(subscriptions) {
        subscriptions.sort((a, b) => a.nextPaymentDate - b.nextPaymentDate);
        const topLatestSubscriptions = subscriptions.filter(subscription => subscription.activityStatus).slice(0, 3);
        return {topLatestSubscriptions, nextPayment: topLatestSubscriptions[0]};
    }

    calculateOverview(subscriptions) {
        const activeSub = subscriptions.filter(sub => sub.activityStatus).length;
        const deactiveSub = subscriptions.filter(sub => !sub.activityStatus).length;
        const {nextPayment} = this.getLastPaidSubscriptions(subscriptions);
        const today = new Date();
        const monthlySpending = subscriptions
            .flatMap(({paidHistory}) => paidHistory.map(({datePayment, amountPayment}) => ({datePayment, amountPayment})))
            .filter(({datePayment}) => datePayment.getFullYear() === today.getFullYear() && datePayment.getMonth() === today.getMonth())
            .reduce((sum, {amountPayment}) => sum += amountPayment, 0);
        return {activeSub, nextPayment: nextPayment.nextPaymentDate, monthlySpending, deactiveSub};
    }
}