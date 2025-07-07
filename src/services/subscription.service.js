const {createSubscription, getSubscriptionsList, deleteSubscription, getOneSubscription, updateSubscription} = require('../models/subscription.model');

module.exports = class SubscriptionService {
  constructor() {
    this.subscriptionsData = [];
    this.message = '';
  };
    
  async addSubscription(userId, data) {
    data.userId = userId;
    await createSubscription(data);
    this.subscriptionsData = await getSubscriptionsList(userId);
    this.message = 'Подписка успешно добавлена';
    return {subscriptionsData: this.setStructureSubscription(this.subscriptionsData), message: this.message};
  };

  async getSubscriptions(userId) {
    try {
      if (!userId) {
        return {error: 'Ошибка. Некорректный ID пользователя'};
      }
      this.subscriptionsData = await getSubscriptionsList(userId);
      return this.setStructureSubscription(this.subscriptionsData);
    } catch (error) {
      console.error(error.message);
      return {error: 'Ошибка доступа к данным пользователя'};
    }
  };

  async getOneSub(idCard, idUser) {
    try {
      if (!idCard || !idUser) {
        return {error: 'Ошибка поиска подписки'};
      }
      this.subscriptionsData = await getOneSubscription(idCard, idUser);
      return this.setStructureSubscription([this.subscriptionsData]);
    } catch (error) {
      console.error(error.message);
      return {error: 'Ошибка доступа к данным'};
    }
  };

  async updateSub(idCard, idUser, data) {
    try {
      if (!idCard || !idUser) {
        return {error: 'Ошибка поиска подписки'};
      }
      this.subscriptionsData = await updateSubscription(idCard, idUser, data);
      return this.setStructureSubscription(this.subscriptionsData);
    } catch (error) {
      console.error(error.message);
      return {error: 'Ошибка доступа к данным'};
    }
  };

  async deleteSub(idCard, idUser) {
    try {
      if (!idCard || !idUser) {
        return {error: 'Ошибка поиска подписки'};
      }
      this.subscriptionsData = await deleteSubscription(idCard, idUser);
      return this.setStructureSubscription(this.subscriptionsData);
    } catch (error) {
      console.error(error.message);
      return {error: 'Ошибка доступа к данным'};
    }
  };

  setStructureSubscription(subscription) {
    const structSubscription = subscription.map((item) => ({
      id: item._id,
      name: item.name,
      amount: item.amount,
      nextPaymentDate: item.nextPaymentDate,
      recurrence: item.recurrence,
      category: item.category,
      activityStatus: item.activityStatus,
      paidStatus: item.paidStatus,
      paidDate: item.paidDate,
    }));
    return structSubscription;
  };
}