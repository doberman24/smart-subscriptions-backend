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

    async regService(data) {
        const userData = {
            login: data.login.toLowerCase(), 
            email: data.email.toLowerCase(), 
            password: await bcrypt.hash(data.password, 10),
            role: 'user', 
        };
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
        login = login.toLowerCase();

        const userFind = await findUser(login);
        if (!userFind) {
            return {error: `Вы ввели неверный пароль, либо акаунта с логином ${login} не существует.`};
        }
        const validPassword = await bcrypt.compareSync(password, userFind.password);
        if (!validPassword) {
            return {error: `Вы ввели неверный пароль либо, акаунта с логином ${login} не существует.`};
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

    async sendRecovery(login) {
        login = login.toLowerCase();
        console.log(login);
        const userFind = await findUser(login);
        if (!userFind) {
            return {error: `Акаунт с логином ${login} не найден`};
        }
        
        const cooldown = 600;
        const diff = Math.floor((Date.now() - userFind.lastSendTime) / 1000);
        if (diff < cooldown) {
            return   {error: 'На почту, связанную с указанным аккаунтом, недавно было отправлено письмо для восстановления пароля. Подождите несколько минут и попробуйте снова.'};
        }

        const regToken = this.generateToken.generateRecoveryToken(userFind.id);
        const hashToken = await bcrypt.hash(regToken.split('.',)[1], 10);
        const res = await updateData(userFind.id, {resetPasswordToken: hashToken, lastSendTime: Date.now(), resetPasswordExpires: Date.now() + 900 * 1000});
        if (!res) return {error: 'Неизвестная ошибка. Повторите попытку позже.'};

        await this.sendMessage.sendPasswordResetMail(userFind.email, regToken);
        return {messageRecovery: 'Письмо успешно отправлено на адрес электронной почты, связанный с указанным аккаунтом. Перейдите по ссылке в письме, чтобы сбросить пароль. Если письмо не появилось во входящих, проверьте папку «Спам» или повторите запрос позже.'};
    }

    async checkPasswordToken(mailToken, getUser = false) {
        const {id, err} = new DecodingToken().decodingRecoveryToken(mailToken);
        if (err) return {error: 'repeated varify'};
        const user = await findUserById(id);

        if (!user || !user.resetPasswordToken) return {error: 'repeated varify'};
        if (user.resetPasswordExpires < Date.now()) return {error: 'token expired'};

        const validToken = await bcrypt.compareSync(mailToken.split('.')[1], user.resetPasswordToken);

        if (!validToken) return {error: 'repeated varify'}


        return getUser ? {user: user} : {message: 'access'};
    }

    async resetPassUser({password, token}) {

        const {user, error} = await this.checkPasswordToken(token, 'getUser');
        if (error) return {error: error}
        console.log(user, error);

        const hashPassword = await bcrypt.hash(password, 10);
        const res = await updateData(user.id, 
            {
                password: hashPassword, 
                lastPasswordChange: Date.now(), 
                resetPasswordToken: '', 
                resetPasswordExpires: null
            });
        if (!res) return {error: 'token expired'};

        return {message: 'success'};
    }
}