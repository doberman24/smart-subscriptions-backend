require('dotenv').config();
const jwt = require('jsonwebtoken')

module.exports = class DecodingToken {
    constructor() {
        this.secretKey = process.env.RESEND_SECRET;
        this.mailSecret =  process.env.EMAIL_SECRET;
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
}