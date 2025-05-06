const { findUserById, updateData, deleteData } = require("../models/user.model")

module.exports = class UserService {
  constructor() {
    this.userData = {};
    this.changeData = {};
  }

  async getUserData(id) {
    try {
      if (!id) {
        return {error: 'Ошибка. Некорректный ID пользователя'};
      }
      this.userData = await findUserById(id);
      return this.setStructureUser(this.userData);
    } catch (error) {
      console.error(error.message);
      return {error: 'Ошибка доступа к данным пользователя'};
    }
  }

  async updateUserData(id, changeDataUser) {
    try {
      if (!id) {
        return {error: 'Ошибка. Некорректный ID пользователя'};
      }
      this.changeData = await updateData(id, changeDataUser);
      return this.setStructureUser(this.changeData);
    } catch (error) {
      console.error(error.message);
      return {error: 'Ошибка сохранения данных'};
    }
  };

  async deleteUser(id) {
    try {
      if (!id) {
        return {error: 'Ошибка. Некорректный ID пользователя'};
      }
      return await deleteData(id);
    } catch (error) {
      console.error(error.message);
      return {error: 'Ошибка сохранения данных'};
    }
  };
  

  setStructureUser(notStructUser) {
    const structUser = {
      user: {
        login: notStructUser.login,
        name: notStructUser.name ? notStructUser.name : notStructUser.login,
        email: notStructUser.email,
        avatarUrl: notStructUser.avatarUrl,
      },
      notifications: {
        reminders: notStructUser.reminders,
        emailReminders: notStructUser.emailReminders,
        smsReminders: notStructUser.smsReminders,
        reminderDaysBefore: notStructUser.reminderDaysBefore,
        preferredHour: notStructUser.preferredHour,
      },
      security: {
        twoFactorAuth: notStructUser.twoFactorAuth,
        lastPasswordChange: notStructUser.lastPasswordChange,
      }
    }
    return structUser;
  };
}