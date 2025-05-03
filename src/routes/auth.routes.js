const AuthController = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');

module.exports = class AuthRotes {
  constructor(router) {
    this.router = router;
    this.authController = new AuthController();
  }

  initRegRoute() {
    this.router.post('/auth/register', this.authController.register.bind(this.authController));
    this.router.post('/auth/login', this.authController.login.bind(this.authController));
  }
}