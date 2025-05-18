const UserController = require("../controllers/user.controller");
const authMiddleware = require("../middlewares/auth.middleware");

module.exports = class UserRoutes {
  constructor(router) {
    this.router = router;
    this.userController = new UserController();
  }

  initRoute() {
    this.router.get('/settings', authMiddleware, this.userController.getUserData.bind(this.userController));
    this.router.patch('/settings', authMiddleware, this.userController.updateUserData.bind(this.userController));
    this.router.delete('/settings', authMiddleware, this.userController.deleteUserData.bind(this.userController));
  }
}