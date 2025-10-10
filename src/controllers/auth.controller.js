const AuthService = require('../services/auth.service');
const jwt = require('jsonwebtoken');
const DecodingToken = require('../utils/decodingToken');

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
        const {login, password} = req.body;
        if (!login || !password) {
            return res.status(401).json({error: 'Заполните все поля'});
        }
        const response = await this.authService.loginService({login, password});
        return response.error ? res.status(403).json(response) : res.status(200).json(response);
    };

    
    async verifyEmail(req, res) {
        const {mailToken} = req.query;
        if (!mailToken || mailToken === 'null') {
            return res.status(400).json({error: 'tokenError', message: 'Ошибка токена'});
        }
        const response = await this.authService.verifingMail(mailToken);
        return response.error ? res.status(401).json(response) : res.status(200).json(response);
    }

    
    async resendStatus(req, res) {
        const headers = req.headers.authorization;
        const { id, error } = new DecodingToken().decoding(headers);
        if (error) return res.status(401).json(error); 
        
        const resendData = await this.authService.repeatSendMessage(id, req.method === 'POST');
        return res.json(resendData);
    }

    async sendRecoveryPass(req, res) {
        const {login} = req.body;
        if (!login) {
            return res.status(401).json({error: 'Заполните все поля'});
        }
        const response = await this.authService.sendRecovery(login);
        // console.log(response);
        return response.error ? res.status(401).json(response) : res.status(200).json(response);
    }

    async forgotPassword(req, res) {
        const {mailToken} = req.query;
        if (!mailToken || mailToken === 'null') {
            return res.status(400).json({error: 'tokenError', message: 'Ошибка токена'});
        }
        const response = await this.authService.checkPasswordToken(mailToken);
        return response.error ? res.status(401).json(response) : res.status(200).json(response);
    }

    async resetPassword(req, res) {
        const {password, confirmPass, token} = req.body;
        if (!password || !confirmPass) {
            return res.status(401).json({error: 'Заполните все поля'});
        }
        if (password !== confirmPass) {
            return res.status(401).json({error: 'Пароли не совпадают'});
        }
        if (!token || token === 'null') {
            return res.status(400).json({error: 'tokenError', message: 'Ошибка токена'});
        }

        const response =  await this.authService.resetPassUser(req.body);
        return response.error ? res.status(403).json(response) : res.status(200).json(response);
    }
}