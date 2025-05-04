const SettingsController = require("../controllers/settings.controller");
const authMiddleware = require("../middlewares/auth.middleware");

module.exports = class NavigateRoutes {
  constructor(router) {
    this.router = router;
    this.SettingsController = new SettingsController();
  }

  initRoute() {
    this.router.post('/settings', authMiddleware, this.SettingsController.getUserData.bind(this.SettingsController))
  }
}