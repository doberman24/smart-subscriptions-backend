const AdminController = require('../controllers/admin.controller');
const authMiddleware = require('../middlewares/auth.middleware');

module.exports = class AdminRoutes {
    constructor(router) {
        this.router = router;
        this.adminController = new AdminController();
    }

    initRoute() {
        this.router.get('/smart-admin', authMiddleware, this.adminController.getAllUsers.bind(this.adminController));
        this.router.get('/smart-admin/:id', authMiddleware, this.adminController.findUser.bind(this.adminController));
        this.router.patch('/smart-admin/:id', authMiddleware, this.adminController.saveUserAdminData.bind(this.adminController));
    }
}