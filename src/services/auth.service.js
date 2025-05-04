const { createUser, findUser } = require('../models/user.model');
const GenerateToken = require('../utils/generateToken');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

module.exports = class AuthService {
    constructor() {
        this.message = '';
        this.generateToken = new GenerateToken(jwt);
    };

    async regService(userData) {
        userData.password = await bcrypt.hash(userData.password, 10);
        const userFind = await findUser(userData.login);
        if(!userFind) {
            await createUser(userData);
            const currentUser = await findUser(userData.login);
            const token = this.generateToken.generateAccessToken(currentUser._id);
            return {message: 'Регистрация прошла успешно', token: token};
        }
        return {error: 'Аккаунт с таким логином уже существует'};
    }

    async loginService({email, password}) {
        const userFind = await findUser(email);
        if (!userFind) {
            return {error: `Акаунт с логином/email ${email} не найден`};
        }
        const validPassword = bcrypt.compareSync(password, userFind.password);
        if (!validPassword) {
            return {error: 'Вы ввели неверный пароль'};
        } 
        const token = this.generateToken.generateAccessToken(userFind._id);
        return {message: 'Вы успешно вошли', token: token};
    }
}