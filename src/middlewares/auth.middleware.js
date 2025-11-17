require('dotenv').config();
const jwt = require('jsonwebtoken')

module.exports = (req, res, next) => {
    // console.log(req.headers.authorization);
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({error: 'Вы не авторизованы'});
        }
        const decodedData = jwt.verify(token, process.env.SECRET_KEY);
        req.user = decodedData;
        // console.log('correct jwt');
        next();
    } catch (error) {
        console.error(error.message);
        return res.status(401).json({error: 'Ошибка подключения'});
    }

}