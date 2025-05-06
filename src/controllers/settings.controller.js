const UserService = require('../services/user.service')

module.exports = class SettingsController {
  constructor() {
    this.userService = new UserService();
    this.response = {user: {}, notifications: {}, security: {}};
  }

  async getUserData(req, res) {
    const user = await this.userService.getUserData(req.user.id);
    if (user.error) return res.status(403).json(user);
    this.response = user;
    return res.status(200).json(this.response);
  }

  async updateUserData(req, res) {
    if (Object.keys(req.body).length === 0) {
      return res.status(200).json({message: 'Изменения не вносились. Сохранять нечего'});
    }
    const user = await this.userService.updateUserData(req.user.id, req.body);
    this.response = user;
    return res.status(200).json({message: 'Данные успешно обновлены', ...this.response});
  }

  async deleteUserData(req, res) {
    const data = await this.userService.deleteUser(req.user.id);
    console.log(data);
    return res.json(data);    
  }
}