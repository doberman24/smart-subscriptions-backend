require('dotenv').config();
const crypto = require('crypto');

module.exports = class GenerateToken {
    constructor(jwt) {
        this.jwt = jwt;
    }

    generateAccessToken(id) {
        const payload = { id };
        return this.jwt.sign(payload, process.env.SECRET_KEY, {expiresIn: '24h'});
    }

    generateMailToken(id) {
        const payload = { id };
        return this.jwt.sign(payload, process.env.EMAIL_SECRET, {expiresIn: '3h'});
    }

    generateResendToken(id) {
        const payload = { id };
        return this.jwt.sign(payload, process.env.RESEND_SECRET, {expiresIn: '1h'});
    }

    generateRecoveryToken(id) {
        const iv = crypto.randomBytes(12);
        const cipher = crypto.createCipheriv('aes-256-gcm', process.env.RECOVERY_SECRET, iv);
        const encrypted = Buffer.concat([cipher.update(id, 'utf8'), cipher.final()]);
        const cryptId = Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('base64url');

        const token = crypto.randomBytes(32).toString('hex');
        return `${cryptId}.${token}`;
    }
};
