require('dotenv').config();

module.exports = class SendMessage {
    constructor() {
        this.nodemailer = require('nodemailer');
        this.transporter = this.nodemailer.createTransport({
            host: 'smtp.beget.com',
            port: 465,
            secure: true,
            auth: {
                user: process.env.mail_domain,
                pass: process.env.mail_pass,
            },
        });
    }

    async sendMessageMail(to, regToken) {
        const mail = {
            from: `"Smart Subscriptions" <${process.env.mail_domain}>`,
            to,
            subject: 'Подтверждение Email',
            text: `Привет! Подтвердите email по ссылке: ${process.env.CLIENT_URL}/verify-email?mailToken=${regToken}`,
            html: ` 
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset="UTF-8">
                        <title>Подтверждение Email</title>
                    </head>
                    <body style="font-family: Arial, sans-serif; line-height: 1.5; color: #1e1e2f;">
                        <div style="max-width: 800px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
                        <h2 style="color: #4f46e5;">Привет!</h2>
                        <p>Вы зарегистрировались в <strong>Smart-Subscriptions</strong>. Пожалуйста, подтвердите свой email, чтобы активировать аккаунт и получать уведомления о подписках.</p>
                        <p style="text-align: center; margin: 30px 0;">
                            <a href="${process.env.CLIENT_URL}/verify-email?mailToken=${regToken}" style="background-color: #4f46e5; color: #fff; padding: 12px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">Подтвердить email</a>
                        </p>
                        <p>Если кнопка не работает, скопируйте ссылку в браузер:</p>
                        <p style="word-break: break-all;">${process.env.CLIENT_URL}/verify-email?mailToken=${regToken}</p>
                        <hr>
                        <p style="font-size: 12px; color: #6c6f81;">Если вы не регистрировались в Smart-Subscriptions, просто проигнорируйте это письмо.</p>
                        </div>
                    </body>
                    </html>
                `,
        };

        await this.transporter.sendMail(mail);
    }

    async sendPasswordResetMail(to, resetToken) {
        const mail = {
            from: `"Smart Subscriptions" <${process.env.mail_domain}>`,
            to,
            subject: 'Сброс пароля',
            text: `Запрос на сброс пароля: ${process.env.CLIENT_URL}/reset-password?mailToken=${resetToken}`,
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <title>Сброс пароля</title>
                </head>
                <body style="font-family: Arial, sans-serif; line-height: 1.5; color: #1e1e2f;">
                    <div style="max-width: 800px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
                        <h2 style="color: #4f46e5;">Сброс пароля</h2>
                        <p>Поступил запрос на сброс пароля для аккаунта, связанного с данным адресом электронной почты.</p>
                        <p>Для создания нового пароля перейдите по ссылке ниже. Ссылка действительна в течение ограниченного времени.</p>
                        <p style="text-align: center; margin: 30px 0;">
                            <a href="${process.env.CLIENT_URL}/reset-password?mailToken=${resetToken}" style="background-color: #4f46e5; color: #fff; padding: 12px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">Сбросить пароль</a>
                        </p>
                        <p>Если кнопка не работает, используйте ссылку:</p>
                        <p style="word-break: break-all;">${process.env.CLIENT_URL}/reset-password?mailToken=${resetToken}</p>
                        <hr>
                        <p style="font-size: 12px; color: #6c6f81;">Если запрос на сброс пароля не выполнялся, игнорируйте это письмо. Текущий пароль останется без изменений.</p>
                    </div>
                </body>
                </html>
            `,
        };

        await this.transporter.sendMail(mail);
    }

}