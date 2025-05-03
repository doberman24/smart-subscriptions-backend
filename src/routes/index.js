const { Router } = require('express');
const AuthRotes = require('./auth.routes');

module.exports = class Routes {
    constructor() {
        this.router = Router()
        this.authRotes = new AuthRotes(this.router);
        this.initRoutes();
    }

    initRoutes() {
        this.authRotes.initRegRoute();
    }
};