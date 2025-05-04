const AuthService = require('../services/auth.service');

module.exports = class AuthController {
    constructor() {
        this.authService = new AuthService();
    };

    async register(req, res) {
        const {login, email, password, confirmPass} = req.body;
        if (!login || !email || !password) {
            return res.status(401).json({error: 'Заполните все поля'});
        }
        if (password !== confirmPass) {
            return res.status(401).json({error: 'Пароли не совпадают'});
        }
        const response =  await this.authService.regService(req.body);
        return response.error ? res.status(403).json(response) : res.status(200).json(response);
    };

    async login(req, res) {
        const {email, password} = req.body;
        if (!email || !password) {
            return res.status(401).json({error: 'Заполните все поля'});
        }
        const response = await this.authService.loginService({email, password});
        return response.error ? res.status(403).json(response) : res.status(200).json(response);
    };
}