const { Router } = require('express');
const AuthRotes = require('./auth.routes');
const SettingsRoutes = require('./settings.routes');
const SubscriptionsRoutes = require('./subscription.routes');

module.exports = class Routes {
    constructor() {
        this.router = Router()
        this.authRotes = new AuthRotes(this.router);
        this.settingsRoutes = new SettingsRoutes(this.router);
        this.subscriptionsRoutes = new SubscriptionsRoutes(this.router);
        this.initRoutes();
    }

    initRoutes() {
        this.authRotes.initRegRoute();
        this.settingsRoutes.initRoute();
        this.subscriptionsRoutes.initRoute();
    }
};