const SettingsController = require("../controllers/settings.controller");
const authMiddleware = require("../middlewares/auth.middleware");

module.exports = class NavigateRoutes {
  constructor(router) {
    this.router = router;
    this.SettingsController = new SettingsController();
  }

  initRoute() {
    this.router.get('/settings', authMiddleware, this.SettingsController.getUserData.bind(this.SettingsController));
    this.router.patch('/settings', authMiddleware, this.SettingsController.updateUserData.bind(this.SettingsController));
    this.router.delete('/settings', authMiddleware, this.SettingsController.deleteUserData.bind(this.SettingsController));
  }
}