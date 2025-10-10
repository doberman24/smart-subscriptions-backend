require('dotenv').config();
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

module.exports = class DecodingToken {
    constructor() {
        this.secretKey = process.env.RESEND_SECRET;
        this.mailSecret =  process.env.EMAIL_SECRET;
        this.recoverySecret =  process.env.RECOVERY_SECRET;
    }

    decoding(headers) {
        const token = headers.split(' ')[1];
        if (!token) {
            return {error: 'Ошибка токена'};
        }
        try {
            const decodedData = jwt.verify(token, this.secretKey);
            return decodedData;
        } catch (error) {
            console.error(error.message);
            return {error: error.message };
        }
    }

    decodingMailToken(mailToken) {
        if (!mailToken) {
            return {error: 'Ошибка токена'};
        }
        try {
            const decodedData = jwt.verify(mailToken, this.mailSecret);
            return decodedData;
        } catch (error) {
            console.error(error.message);
            return {err: error.message };
        }
    }

     decodingRecoveryToken(mailToken) {
        if (!mailToken) {
            return {error: 'Ошибка токена'};
        }
        try {
            const [id,] = mailToken.split('.');
            const data = Buffer.from(id, 'base64url');
            const iv = data.subarray(0, 12);
            const tag = data.subarray(12, 28);
            const encrypted = data.subarray(28);
            const decipher = crypto.createDecipheriv('aes-256-gcm', this.recoverySecret, iv);
            decipher.setAuthTag(tag);
            return {id: decipher.update(encrypted, null, 'utf8') + decipher.final('utf8')};
        } catch (error) {
            console.error(error.message);
            return {err: error.message };
        }
    }
}