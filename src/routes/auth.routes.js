const AuthController = require('../controllers/auth.controller');

module.exports = class AuthRotes {
  constructor(router) {
    this.router = router;
    this.authController = new AuthController();
  }

  initRegRoute() {
    this.router.post('/auth/register', this.authController.register.bind(this.authController));
    this.router.post('/auth/login', this.authController.login.bind(this.authController));
    this.router.get('/verify-email', this.authController.verifyEmail.bind(this.authController));
    this.router.get('/forgot-password', this.authController.forgotPassword.bind(this.authController));
    this.router.post('/reset-password', this.authController.resetPassword.bind(this.authController));
    this.router.get('/resend-status', this.authController.resendStatus.bind(this.authController));
    this.router.post('/resend-status', this.authController.resendStatus.bind(this.authController));
    this.router.post('/send-recover', this.authController.sendRecoveryPass.bind(this.authController));
  }
}