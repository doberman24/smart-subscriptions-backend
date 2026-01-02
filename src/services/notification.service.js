const {DateTime} = require('luxon');
const { findUserById } = require('../models/user.model');
const mongoose = require("mongoose");
const { getSubscriptionsList } = require('../models/subscription.model');
const { ObjectId } = require('mongoose').mongo.BSON;

module.exports = class NotificationService {
    constructor() {
        this.agendaJobs = mongoose.connection.collection('agendaJobs');
        this.notification = mongoose.connection.collection('notifications');
        this.subscriotions = mongoose.connection.collection('subscriptions');
    }

    async addTask(userId, subscription) {
        const {id, nextPaymentDate, activityStatus} = subscription;
        try {
            const user = await findUserById(userId);
            const sendDate = this.agendaNotificationDate(nextPaymentDate, user);

            const type = 'subscription_reminder';
            const channel = [...(user.emailReminders ? ['email'] : []), ...(user.smsReminders ? ['sms'] : [])];

            await this.agendaJobs.insertOne({
                name: 'generate notification',
                type: 'normal',
                priority: 0,
                data: {
                    userId, 
                    subscriptionId: id, 
                    sendDate,
                    type,
                    channel,
                },
                nextRunAt: sendDate,
                disabled: !(user.reminders && activityStatus),
            });
            await this.agendaJobs.createIndex(
                { lastFinishedAt: 1 },
                { expireAfterSeconds: 30 * 24 * 60 * 60 },
            );

        } catch (error) {
            console.error('Agenda write failed', error); 
            throw error;
        }
    }

    async updateTask(userId, subscription) {
        const {id, nextPaymentDate, activityStatus} = subscription;
        try {
            const user = await findUserById(userId);
            const sendDate = this.agendaNotificationDate(nextPaymentDate, user);
            const currentTask = await this.agendaJobs.find({'data.userId': userId, 'data.subscriptionId': id}).toArray();
            const task = currentTask.some(task => !task.lastFinishedAt) ? 
                await this.agendaJobs.updateOne(
                    {'data.userId': userId, 'data.subscriptionId': id, lastFinishedAt: {$exists: false}},
                    {$set: {
                        'data.sendDate': sendDate,
                        nextRunAt: sendDate,
                        disabled: !(user.reminders && activityStatus),
                    }},
                ) :
                this.addTask(userId, subscription);
        } catch (error) {
            console.error('Agenda write failed', error); 
            throw error;
        }
    }

    async changeOptionsUser(user) {
        try {
            const userId = user.id || user._id.toString();
            const subscriptions = await getSubscriptionsList(userId);
            const limit = 10;
            let queue = [];
            
            for (let subscription of subscriptions) {
                const sendDate = this.agendaNotificationDate(subscription.nextPaymentDate, user);
                const job = async () => {
                    return await this.agendaJobs.updateOne(
                        {'data.userId': userId, 'data.subscriptionId': subscription.id, lastFinishedAt: {$exists: false}},
                        {$set: {
                            'data.sendDate': sendDate,
                            'data.channel': [...(user.emailReminders ? ['email'] : []), ...(user.smsReminders ? ['sms'] : [])],
                            nextRunAt: sendDate,
                            disabled: !(user.reminders && (subscription.activityStatus && (user.emailReminders || user.smsReminders))),
                        }},
                    );
                }
            
                queue = [...queue, job()];

                if (queue.length >= limit) { 
                    await Promise.all(queue);
                    queue.length = 0;
                }
            }
            if (queue.length) await Promise.all(queue);
        } catch (error) {
            console.error('Agenda write failed', error); 
            throw error;
        }
    }

    async deleteTask(subscriptionId = null, userId = null) {
        try {
            if (userId) {
                await this.agendaJobs.deleteMany({'data.userId': userId});
                await this.notification.deleteMany({userId: new ObjectId(userId)});
            } else {
                await this.agendaJobs.deleteMany({'data.subscriptionId': subscriptionId});
                await this.notification.deleteMany({subscriptionId: new ObjectId(subscriptionId)});
            }
        } catch (error) {
            console.error('Agenda delete failed', error); 
            throw error;
        }
    }

    agendaNotificationDate(nextPaymentDate, {reminderDaysBefore, preferredHour, timeZone}) {
        const [hour, minutes] = preferredHour.split(':').map(Number);
        
        const paymentDate = new Date(nextPaymentDate);
        paymentDate.setDate(paymentDate.getDate() - reminderDaysBefore);

        const endTime = DateTime.fromJSDate(paymentDate, {zone: timeZone})
        .set({hour: hour, minute: minutes});
        return endTime.toUTC().toJSDate();
    }
}