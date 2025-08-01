const { getSubscriptionsList, getFilterSubscriptions } = require("../models/subscription.model");
const { findUserById, updateData } = require("../models/user.model");
const SubscriptionService = require("./subscription.service");

module.exports = class AnalyticsService {
    recommendations = [
        {
            id: "rec_001",
            type: "info",
            header: "Включите или удалите неиспользуемые подписки", 
            message: "Вы не использовали подписку 'Coursera Plus' более 3 месяцев",
        },
        {
            id: "rec_002",
            type: "warning",
            header: "Увеличение стоимости", 
            message: "Подписка 'Netflix' подорожала на 20%",
        },
        {
            id: "rec_003",
            type: "warning",
            header: "Высокая стоимость", 
            message: "Вы тратите более 2500 ₽ на категорию 'ЖКХ' в месяц",
        },
    ]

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
        try {
            if (!userId) {
                return {error: 'Ошибка. Некорректный ID пользователя'};
            }
            let user = null;
            if (filters) {
                if (!Object.keys(filters).length) return {error: 'Ошибка. Некорректные данные'};
                user = await updateData(userId, {analyticsFilters: {...filters}});
            } else {
                user = await findUserById(userId);
            }

            const subscriptions = await this.setSortSubscriptions(userId, user.analyticsFilters);
            const overview = this.calculateOverview(subscriptions, user.analyticsFilters);
            const topSubscriptions = this.getMaxPaidSub(subscriptions);
            const recurringPayments = await this.getRecurringSub(await getSubscriptionsList(userId));
            const categoryBreakdown = this.categoryHistoruPayment(subscriptions, user.analyticsFilters).sumCategoryPayment;
            const spendingOverTime = this.categoryHistoruPayment(subscriptions, user.analyticsFilters).sumDatePayment;
            const activeBreakdown = [
                {category: 'active', amount: overview.activeSub},
                {category: 'deactive', amount: overview.deactiveSub}
            ]
            
            return this.setStructureAnalytics(
                {
                    filters: user.analyticsFilters, 
                    topSubscriptions, 
                    recurringPayments, 
                    overview,
                    categoryBreakdown,
                    spendingOverTime,
                    activeBreakdown,
                }
            );
        } catch (error) {
            console.error(error.message);
            return {error: 'Ошибка доступа к данным пользователя'};
        }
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
        const deactiveSub = sortSubscriptions.filter(sub => !sub.activityStatus).length;

        return { activeSub, totalPayments: mainSum, averageMonth: Math.ceil(average), deactiveSub };
    }

    categoryHistoruPayment(subscriptions, {period}) {
        const categoryPayment = subscriptions.map(({category, paidHistory}) => ({category: category, amount: this.categoryCosts(paidHistory, period)}));
        categoryPayment.sort((a, b) => a.category.localeCompare(b.category));
        let sumCategoryPayment = [];
        for (let i = 0; i < categoryPayment.length; i++) {
            if (categoryPayment[i].category === categoryPayment[i + 1]?.category) {
                categoryPayment[i + 1].amount += categoryPayment[i].amount;
            } else {
                sumCategoryPayment = [...sumCategoryPayment, categoryPayment[i]];
            }
        }

        const datePayment = subscriptions.flatMap(({paidHistory}) => paidHistory.map(({datePayment, amountPayment}) => ({datePayment, amountPayment})));
        datePayment.sort((a, b) => a.datePayment - b.datePayment);
        let sumDatePayment = [];
        for (let i = 0; i < datePayment.length; i++) {
            if (datePayment[i].datePayment.toISOString().split('T')[0] === datePayment[i + 1]?.datePayment.toISOString().split('T')[0]) {
                datePayment[i + 1].amountPayment += datePayment[i].amountPayment;
            } else {
                sumDatePayment = [...sumDatePayment, datePayment[i]];
            }
        }

        return {sumCategoryPayment, sumDatePayment};
    }

    categoryCosts(paidHistory, period) {
        const lastDay = new Date();
        if (period !== 'all') {
            let numPeriod = this.periodFilter[period];
            lastDay.setMonth(lastDay.getMonth() - numPeriod);
        }

        const paid = paidHistory.reduce((sum, {datePayment, amountPayment}) => {
            return (datePayment >= lastDay) || (period === 'all') ? sum + amountPayment : sum;
        }, 0);
        return paid;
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

    async setStructureAnalytics ({filters, topSubscriptions, recurringPayments, overview, categoryBreakdown, spendingOverTime, activeBreakdown}) {
        const structureData = {
            filters,
            topSubscriptions: await this.subscriptionService.setStructureSubscription(topSubscriptions), 
            recurringPayments,
            overview,
            categoryBreakdown,
            spendingOverTime,
            recommendations: this.recommendations,
            activeBreakdown,
        }
        return structureData;
    };

}