const { createUser, findUser, findUserById, updateData } = require('../models/user.model');
const GenerateToken = require('../utils/generateToken');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const SendMessage = require('../utils/sendMessage');
const DecodingToken = require('../utils/decodingToken');

module.exports = class AuthService {
    constructor() {
        this.message = '';
        this.generateToken = new GenerateToken(jwt);
        this.sendMessage = new SendMessage();
    };

    async regService(userData) {
        userData.password = await bcrypt.hash(userData.password, 10);
        const userFind = await findUser(userData.login);
        if(!userFind) {
            await createUser(userData);
            const currentUser = await findUser(userData.login);
            const resendToken = await this.getResendToken(currentUser, 'reg');
            return {message: 'Регистрация прошла успешно', resendToken};
        }
        return {error: 'Аккаунт с таким логином уже существует'};
    }

    async loginService({login, password}) {
        const userFind = await findUser(login);
        if (!userFind) {
            return {error: `Акаунт с логином ${login} не найден`};
        }
        const validPassword = bcrypt.compareSync(password, userFind.password);
        if (!validPassword) {
            return {error: 'Вы ввели неверный пароль'};
        }
        if (userFind.emailVerified) {
            const token = this.generateToken.generateAccessToken(userFind._id);
            return {message: 'Вы успешно вошли', token};
        }
        const resendToken = await this.getResendToken(userFind);
        return {message: 'Email Not Verified', resendToken};
    }

    async getResendToken(user, reg) {
        if (reg) {
            const regToken = this.generateToken.generateMailToken(user._id);
            await this.sendMessage.sendMessageMail(user.email, regToken);
        }    
        const resendToken = this.generateToken.generateResendToken(user._id);
        return resendToken;
    }

    async repeatSendMessage(userId, change = false) {
        
        const user = await findUserById(userId);
        console.log(user);
        if (user.emailVerified) return;

        const cooldown = 600;
        const diff = Math.floor((Date.now() - user.lastSendTime) / 1000);
        
        if (diff < cooldown) {
            return {remainingStatus: false, cooldown: cooldown - diff, email: user.email};
        }
        if (change) {
            change && await updateData(userId, {lastSendTime: Date.now()});
            const regToken = this.generateToken.generateMailToken(user._id);
            await this.sendMessage.sendMessageMail(user.email, regToken);
            return {remainingStatus: false, cooldown: cooldown, email: user.email};
        }
        return {remainingStatus: true, cooldown: 0, email: user.email};
    }

    async verifingMail(mailToken) {
        const { id, err } = new DecodingToken().decodingMailToken(mailToken);
        if (err) return {error: err};
        
        const user = await findUserById(id);
        if (!user || user.emailVerified) return {error: 'repeated varify'}; 

        await updateData(user, {emailVerified: true});
        const updateUser = await findUserById(id);
        if (updateUser.emailVerified) {
            return {message: 'Почта подтверждена'};
        }
    }
}