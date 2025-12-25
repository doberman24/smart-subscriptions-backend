const { Router } = require('express');
const AuthRotes = require('./auth.routes');
const UserRoutes = require('./user.routes');
const SubscriptionsRoutes = require('./subscription.routes');
const AnalyticsRoutes = require('./analytics.routes');
const AdminRoutes = require('./admin.routes');

module.exports = class Routes {
    constructor() {
        this.router = Router()
        this.authRotes = new AuthRotes(this.router);
        this.userRoutes = new UserRoutes(this.router);
        this.subscriptionsRoutes = new SubscriptionsRoutes(this.router);
        this.analyticsRoutes = new AnalyticsRoutes(this.router);
        this.adminRoutes = new AdminRoutes(this.router);
        this.initRoutes();
    }

    initRoutes() {
        this.authRotes.initRegRoute();
        this.userRoutes.initRoute();
        this.subscriptionsRoutes.initRoute();
        this.analyticsRoutes.initRoute();
        this.adminRoutes.initRoute();
    }
};