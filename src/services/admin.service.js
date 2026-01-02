const { getUsersList, findUserById, updateDataAdmin} = require("../models/user.model");
const NotificationService = require("./notification.service");
const UserService = require("./user.service")

module.exports = class AdminService {
  constructor() {
    this.userService = new UserService();
    this.notificationService = new NotificationService();
  }

  async getUsers({id}) {
    try {
      if (!id) {
          return {error: 'Ошибка. Некорректный ID пользователя'};
      }

      const currentUser = await findUserById(id);
      if (currentUser.role !== 'admin') return {error: 'Ошибка доступа к данным пользователя'}; 
      
      const usersList = await getUsersList();
      return {users: usersList, currentUser: this.userService.setStructureUser(currentUser)};
    } catch (error) {
      console.error(error.message);
      return {error: 'Ошибка доступа к данным пользователя'};
    }
  }

    async getSelectUser({id}, idSelectUser) {
    try {
      if (!id) {
          return {error: 'Ошибка. Некорректный ID пользователя'};
      }

      const currentUser = await findUserById(id);
      if (currentUser.role !== 'admin') return {error: 'Ошибка доступа к данным пользователя'}; 
      
      const findSelectUser = await findUserById(idSelectUser, true);
      return {selectUser: findSelectUser};
    } catch (error) {
      console.error(error.message);
      return {error: 'Ошибка доступа к данным пользователя'};
    }
  }

  async updateUserAdminData(adminId, updateDataUser, updateUserId) {
    try {
      if (!adminId.id || !updateUserId) {
          return {error: 'Ошибка. Некорректный ID пользователя'};
      }
      const currentUser = await findUserById(adminId.id);
      if (currentUser.role !== 'admin') return {error: 'Ошибка доступа к данным пользователя'};


      if (updateDataUser.email) {
        updateDataUser.email = updateDataUser.email.toLowerCase();
        updateDataUser.emailVerified = false;
      }

      const changeData = await updateDataAdmin(updateUserId, updateDataUser);
      
      const remindValue = ['reminders', 'emailReminders', 'smsReminders', 'reminderDaysBefore', 'preferredHour'];
      if (remindValue.some(key => key in updateDataUser)) {
        await this.notificationService.changeOptionsUser(changeData);
      }

      return {updateDataUser: changeData};
    } catch (error) {
      console.error(error.message);
      return {error: 'Ошибка доступа к данным пользователя'};
    }
  }
}