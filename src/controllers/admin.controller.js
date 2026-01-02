const AdminService = require("../services/admin.service");

module.exports = class AdminController {
  constructor() {
    this.adminService = new AdminService();
  }

  async getAllUsers(req, res) {
    const response = await this.adminService.getUsers(req.user);
    if (response.error) return res.status(403).json(response);
    return res.status(200).json({message: 'Данные получены', response});
  }

  async findUser(req, res) {
    const response = await this.adminService.getSelectUser(req.user, req.params.id);
    if (response.error) return res.status(403).json(response);
    return res.status(200).json({message: 'Данные получены', response});
  }

  async saveUserAdminData(req, res) {
    if (Object.keys(req.body).length === 0) {
      return res.status(200).json({message: 'Изменения не вносились. Сохранять нечего'});
    }
    const response = await this.adminService.updateUserAdminData(req.user, req.body, req.params.id);
    if (response.error) return res.status(403).json(response);
    return res.status(200).json({message: 'Данные обновлены', response});
  }
}