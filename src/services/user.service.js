const { findUserById, updateData, deleteData } = require("../models/user.model")
const bcrypt = require('bcrypt');
const NotificationService = require('./notification.service');

module.exports = class UserService {
  constructor() {
    this.userData = {};
    this.changeData = {};
    this.notificationService = new NotificationService();
  }

  async getUserData(id, localTz) {
    try {
      if (!id) {
        return {error: 'Ошибка. Некорректный ID пользователя'};
      }
      if (localTz) {
        this.userData = await updateData(id, {timeZone: localTz});
        await this.notificationService.changeOptionsUser(this.userData);
      } else {
        this.userData = await findUserById(id);
      }
      return this.setStructureUser(this.userData);
    } catch (error) {
      console.error(error.message);
      return {error: 'Ошибка доступа к данным пользователя'};
    }
  }

  async updateUserData(id, changeDataUser, newPass = null) {
    try {
      if (!id) {
        return {error: 'Ошибка. Некорректный ID пользователя'};
      }
      if (newPass) {
        const checkUser = await findUserById(id);
        const validPassword = bcrypt.compareSync(changeDataUser.password, checkUser.password);
        if (!validPassword) {
          return {message: 'Вы ввели неверный пароль'};
        }
        const hashPassword = await bcrypt.hash(newPass, 10);
        const lastPasswordChange = new Date();
        changeDataUser.password = hashPassword;
        changeDataUser.lastPasswordChange = lastPasswordChange;
      }
      if (changeDataUser.email) {
        changeDataUser.email = changeDataUser.email.toLowerCase();
        changeDataUser.emailVerified = false;
      }

      this.changeData = await updateData(id, changeDataUser);
      
      const remindValue = ['reminders', 'emailReminders', 'smsReminders', 'reminderDaysBefore', 'preferredHour'];
      if (remindValue.some(key => key in changeDataUser)) {
        await this.notificationService.changeOptionsUser(this.changeData);
      }
      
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
      await this.notificationService.deleteTask(null, id);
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
        emailVerified: notStructUser.emailVerified,
        role: notStructUser.role,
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