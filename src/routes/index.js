const { Router } = require('express');
const TestController = require('../controllers/TestController');

module.exports = class Routes {
    router = new Router()

    constructor() {
        this.testController = new TestController();
        this.initRoutes();
    }

    initRoutes() {
        this.router.get('/', this.testController.initController.bind(this.testController));
    }
};