require('dotenv').config();
module.exports = class GenerateToken {
    constructor(jwt) {
        this.jwt = jwt;
    }

    generateAccessToken(id) {
        const payload = { id };
        return this.jwt.sign(payload, process.env.SECRET_KEY, {expiresIn: '24h'});
    }
};
