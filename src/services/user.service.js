const { findUserById } = require("../models/user.model")

module.exports = class UserService {
  constructor() {
    this.userData = {};
  }

  async getUserData(id) {
    try {
      if (!id) {
        return {error: 'Ошибка. Некорректный ID пользователя'};
      }
      this.userData = await findUserById(id);
      return this.userData;
    } catch (error) {
      console.error(error.message);
      return {error: 'Ошибка. Некорректный ID пользователя'};
    }
  }
}