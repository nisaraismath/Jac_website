import { Op } from 'sequelize';
import { sequelize } from '../db.js';
import { addActivity } from '../models/activity.model.js';
import { Lead } from '../models/lead.model.js';
import { sendFollowUpEmail } from './email.service.js';

let isRunning = false;

export async function processFollowUps() {
  if (isRunning) return;
  isRunning = true;
  try {
    const staleBefore = new Date(Date.now() - 5 * 60 * 1000);
    await Lead.update({ follow_up_status: 'pending', follow_up_claimed_at: null }, {
      where: { follow_up_status: 'sending', follow_up_claimed_at: { [Op.lt]: staleBefore }, replied_at: null },
    });

    const dueLead = await sequelize.transaction(async (transaction) => {
      const lead = await Lead.findOne({
        where: { follow_up_status: 'pending', follow_up_due_at: { [Op.lte]: new Date() }, replied_at: null },
        order: [['follow_up_due_at', 'ASC']], transaction,
        lock: transaction.LOCK.UPDATE,
        skipLocked: true,
      });
      if (!lead) return null;
      await lead.update({ follow_up_status: 'sending', follow_up_claimed_at: new Date(), follow_up_attempts: lead.follow_up_attempts + 1 }, { transaction });
      await addActivity(lead.id, 'follow_up_attempt_started', `Follow-up delivery attempt ${lead.follow_up_attempts + 1} started.`, transaction);
      return { id: lead.id, name: lead.name, email: lead.email, attempt: lead.follow_up_attempts + 1 };
    });
    if (!dueLead) return;

    const stillDue = await Lead.findOne({ where: { id: dueLead.id, replied_at: null, follow_up_status: 'sending' }, attributes: ['id'] });
    if (!stillDue) return;
    try {
      await sendFollowUpEmail(dueLead);
      await sequelize.transaction(async (transaction) => {
        await Lead.update({ follow_up_status: 'sent', engagement_status: 'follow_up_sent', follow_up_due_at: null, follow_up_claimed_at: null }, {
          where: { id: dueLead.id, replied_at: null }, transaction,
        });
        await addActivity(dueLead.id, 'follow_up_sent', '30-minute follow-up email sent.', transaction);
      });
    } catch (error) {
      await sequelize.transaction(async (transaction) => {
        const willRetry = dueLead.attempt < 3;
        const retryAt = new Date(Date.now() + 5 * 60 * 1000 * dueLead.attempt);
        await Lead.update({
          follow_up_status: willRetry ? 'pending' : 'failed',
          engagement_status: willRetry ? 'initial_email_sent' : 'failed',
          follow_up_due_at: willRetry ? retryAt : null,
          follow_up_claimed_at: null,
        }, {
          where: { id: dueLead.id }, transaction,
        });
        await addActivity(dueLead.id, willRetry ? 'follow_up_retry_scheduled' : 'follow_up_failed',
          willRetry
            ? `Follow-up attempt ${dueLead.attempt} failed; retry scheduled for ${retryAt.toISOString()}. ${error instanceof Error ? error.message : 'Follow-up email failed.'}`
            : `Follow-up failed after ${dueLead.attempt} attempts. ${error instanceof Error ? error.message : 'Follow-up email failed.'}`,
          transaction);
      });
    }
  } finally { isRunning = false; }
}

export function startFollowUpWorker() {
  // The persistent due timestamp is stored in PostgreSQL; polling resumes after restarts.
  void processFollowUps().catch((error) => console.error('Follow-up worker error:', error));
  setInterval(() => void processFollowUps().catch((error) => console.error('Follow-up worker error:', error)), 15_000).unref();
}
