const UserService = require('../services/user.service')

module.exports = class SettingsController {
  constructor() {
    this.userService = new UserService();
    this.response = {message: null, userData: {}};
  }

  async getUserData(req, res) {
    const user = await this.userService.getUserData(req.user.id);
    if (user.error) return res.status(403).json(user);
    this.response.userData = user;
    return res.status(200).json(this.response);
  }

  async updateUserData(req, res) {
    if (Object.keys(req.body).length === 0) {
      this.response.message = 'Изменения не вносились. Сохранять нечего';  
      return res.status(200).json(this.response);
    }
    const user = await this.userService.updateUserData(req.user.id, req.body);
    this.response.message = 'Данные успешно обновлены';
    this.response.userData = user;
    return res.status(200).json(this.response);
  }

  async deleteUserData(req, res) {
    const data = await this.userService.deleteUser(req.user.id);
    console.log(data);
    return res.json(data);    
  }
}