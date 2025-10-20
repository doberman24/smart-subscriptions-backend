const UserService = require('../services/user.service')

module.exports = class UserController {
  constructor() {
    this.userService = new UserService();
    this.response = {message: null, userData: {}};
  }

  async getUserData(req, res) {
    const user = await this.userService.getUserData(req.user.id, req.query.localTz);
    if (user.error) return res.status(403).json(user);
    this.response.userData = user;
    return res.status(200).json(this.response);
  }

  async updateUserData(req, res) {
    if (req.user.id === '68a4bdbe0569cbfce09124cc') {
      this.response.message = 'В демонстрационном режиме нельзя вносить изменения.';
      return res.status(200).json(this.response);
    }

    if (Object.keys(req.body).length === 0) {
      this.response.message = 'Изменения не вносились. Сохранять нечего'; 
      return res.status(200).json(this.response);
    }
    
    if (req.body.password !== undefined && req.body.passwordNew !== undefined && req.body.confirmPass !== undefined) {
      const user = await this.changePassword(req.user.id, req.body);
      if (user.message) {
        this.response.message = user.message;
      } else {
        this.response.message = 'Данные успешно обновлены';
        this.response.userData = user;
      }
      return res.status(200).json(this.response);
    }
    const user = await this.userService.updateUserData(req.user.id, req.body);
    this.response.message = 'Данные успешно обновлены';
    this.response.userData = user;
    return res.status(200).json(this.response);
  }

  async changePassword(id, data) {
    if (!data.password || !data.passwordNew || !data.confirmPass) {
      return {message: 'Заполните все поля'};
    }
    if (data.passwordNew !== data.confirmPass) {
      return {message: 'Пароли не совпадают'};
    }
    const changePass = await this.userService.updateUserData(id, {password: data.password}, data.passwordNew);
    return changePass;
  }

  async deleteUserData(req, res) {
    if (req.user.id === '68a4bdbe0569cbfce09124cc') {
      this.response.message = 'В демонстрационном режиме нельзя вносить изменения.';
      return res.status(200).json(this.response);
    }
    const data = await this.userService.deleteUser(req.user.id);
    return res.json(data);    
  }
}