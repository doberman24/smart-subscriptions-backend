const UserService = require('../services/user.service')

module.exports = class SettingsController {
  constructor() {
    this.userService = new UserService();
    this.response = {user: {}, notifications: {}, security: {}};
  }

  async getUserData(req, res) {
    const user = await this.userService.getUserData(req.user.id);
    if (user.error) return res.status(403).json(user);
    this.response = {
      user: {
        login: user.login,
        name: user.name ? user.name : user.login,
        email: user.email,
        avatarUrl: user.avatarUrl,
      },
      notifications: {
        reminders: user.reminders,
        emailReminders: user.emailReminders,
        smsReminders: user.smsReminders,
        reminderDaysBefore: user.reminderDaysBefore,
        preferredHour: user.preferredHour,
      },
      security: {
        twoFactorAuth: user.twoFactorAuth,
        lastPasswordChange: user.lastPasswordChange,
      }
    }
    return res.status(200).json(this.response);
  }
}