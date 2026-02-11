const { findUserById } = require("../models/user.model")
const NotificationService = require('./notification.service');
const {
  createSubscription, 
  getSubscriptionsList, 
  deleteSubscription, 
  getOneSubscription, 
  updateSubscription
} = require('../models/subscription.model');

module.exports = class SubscriptionService {
  constructor() {
    this.notificationService = new NotificationService();
    this.subscriptionsData = [];
    this.message = '';
  };
    
  async addSubscription(userId, data) {
    data.userId = userId;
    data.paidHistory = [
      {
        datePayment: data.paidDate,
        amountPayment: data.amount,
      }
    ];
    const newSubscription = await createSubscription(data);
    await this.notificationService.addTask(userId, newSubscription);
    this.subscriptionsData = await getSubscriptionsList(userId);
    this.message = 'Подписка успешно добавлена';
    return {subscriptionsData: await this.setStructureSubscription(this.subscriptionsData, userId), message: this.message};
  };

  async getSubscriptions(userId) {
    try {
      if (!userId) {
        return {error: 'Ошибка. Некорректный ID пользователя'};
      }
      this.subscriptionsData = await getSubscriptionsList(userId);
      return await this.setStructureSubscription(this.subscriptionsData, userId);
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
      return await this.setStructureSubscription([this.subscriptionsData], idUser);
    } catch (error) {
      console.error(error.message);
      return {error: 'Ошибка доступа к данным'};
    }
  };

  async updateSub(idCard, idUser, data) {
    if (!idCard || !idUser) {
      return {error: 'Ошибка поиска подписки'};
    }
    const oldSub = await this.getOneSub(idCard, idUser);
    if (!oldSub.length) return oldSub;

    try {
      const {id: newId, ...newData} = data;
      const {id: oldId, ...oldData} = oldSub[0];

      oldData.nextPaymentDate = new Date(oldData.nextPaymentDate).toISOString().slice(0, 10);
      oldData.paidDate = new Date(oldData.paidDate).toISOString().slice(0, 10);
      if (Object.entries(oldData).every(([key, value]) => value == newData[key])) {
        return false;
      };
      this.setPaid(data, newData, oldData);

      const newUpdateSubscription =  await updateSubscription(idCard, idUser, data);
      if (
        newUpdateSubscription.nextPaymentDate.toISOString() !== oldSub[0].nextPaymentDate.toISOString() || 
        newUpdateSubscription.activityStatus !== oldSub[0].activityStatus
      ) {
        await this.notificationService.updateTask(idUser, newUpdateSubscription)
      }
      this.subscriptionsData = await getSubscriptionsList(idUser);
      return await this.setStructureSubscription(this.subscriptionsData, idUser);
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
      await this.notificationService.deleteTask(idCard);
      return await this.setStructureSubscription(this.subscriptionsData, idUser);
    } catch (error) {
      console.error(error.message);
      return {error: 'Ошибка доступа к данным'};
    }
  };

  async checkValidDataSub(subscription, reminder) {
    const todayDate = new Date();
    const {reminders, reminderDaysBefore} = reminder;

    if (reminders) todayDate.setDate(todayDate.getDate() + reminderDaysBefore);

    if (subscription.nextPaymentDate < todayDate && subscription.paidStatus) {
      subscription = await updateSubscription(subscription._id, subscription.userId, {paidStatus: false});
    }
    if (subscription.nextPaymentDate > todayDate && !subscription.paidStatus) {
      subscription = await updateSubscription(subscription._id, subscription.userId, {paidStatus: true});
    }
    if (subscription.paidDate >= subscription.nextPaymentDate) {
      subscription = await updateSubscription(
        subscription._id, 
        subscription.userId, 
        {
          paidStatus: true, 
          nextPaymentDate: this.checkRecurrence(subscription.nextPaymentDate, subscription.recurrence),
        }
      );
      await this.notificationService.updateTask(subscription.userId.toString(), subscription);
    }

    return subscription;
  }

  setPaid (data, newData, oldData) {
    const isChangePaidStatus = newData.paidStatus && !oldData.paidStatus;
    const isNotChangePaidStatus = newData.paidStatus && oldData.paidStatus;

    if (isChangePaidStatus) {
      if(newData.paidDate === oldData.paidDate) data.paidDate = new Date();
      if (newData.nextPaymentDate === oldData.nextPaymentDate) {
        data.nextPaymentDate = this.checkRecurrence(
          new Date(data.nextPaymentDate), 
          data.recurrence);
      }
      data.paidHistory = true;
    }

    if (isNotChangePaidStatus) {
      const isChangeNextPaid = newData.nextPaymentDate > oldData.nextPaymentDate;
      const isChangePaidDate = newData.paidDate > oldData.paidDate;
      
      if (isChangeNextPaid && isChangePaidDate) {
        if (newData.paidDate <= newData.nextPaymentDate) {
          data.paidHistory = true;
        }
      }
    }  
  }

  async setStructureSubscription(subscriptions, idUser) {
    const user = await findUserById(idUser);
    const reminder = {reminders: user.reminders, reminderDaysBefore: user.reminderDaysBefore};

    const structSubscription = await Promise.all(subscriptions.map(async (item) => {
      item = await this.checkValidDataSub(item, reminder);
      return {
        id: item._id,
        name: item.name,
        amount: item.amount,
        nextPaymentDate: item.nextPaymentDate,
        recurrence: item.recurrence,
        category: item.category,
        activityStatus: item.activityStatus,
        paidStatus: item.paidStatus,
        paidDate: item.paidDate,
        paidHistory: item.paidHistory,
      }
    }));
    return structSubscription;
  };

  checkRecurrence(date, recurrence) {
    const newDate = date;
    if(recurrence === 'monthly') newDate.setMonth(newDate.getMonth() + 1);
    if(recurrence === 'yearly') newDate.setFullYear(newDate.getFullYear() + 1);
    if(recurrence === 'weekly') newDate.setDate(newDate.getDate() + 7);
    return newDate;
  }
}