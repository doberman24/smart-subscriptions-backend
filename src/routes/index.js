const { Router } = require('express');
const AuthRotes = require('./auth.routes');
const NavigateRoutes = require('./navigate.routes');

module.exports = class Routes {
    constructor() {
        this.router = Router()
        this.authRotes = new AuthRotes(this.router);
        this.navigateRoutes = new NavigateRoutes(this.router);
        this.initRoutes();
    }

    initRoutes() {
        this.authRotes.initRegRoute();
        this.navigateRoutes.initRoute();
    }
};