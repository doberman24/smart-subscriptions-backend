module.exports = class TestController {
    constructor() {
        this.data = {message: 'Hello World!'};
    }

    async initController(req, res) {
        console.log(req.query);
        return res.json(this.data);
    }
}