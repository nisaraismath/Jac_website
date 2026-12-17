import { DataTypes, Model, Op, type Optional } from 'sequelize';
import { sequelize } from '../db.js';
import { addActivity } from './activity.model.js';
import { InboundEvent } from './inboundEvent.model.js';

export interface LeadInput {
   name: string;
   phone: string; 
   email: string; 
   need: string; 
   location: string; 
   message: string; 
   consent: boolean;
}

interface LeadAttributes extends LeadInput {
  id: string; 
  idempotency_key: string | null;
  engagement_status: string; 
  initial_email_id: string | null; 
  initial_message_id: string | null;
  initial_email_sent_at: Date | null; 
  follow_up_due_at: Date | null; 
  follow_up_status: string;
  follow_up_claimed_at: Date | null; 
  follow_up_attempts: number;
  replied_at: Date | null; 
  thank_you_status: string;
  created_at: Date; updated_at: Date;
}

type LeadCreationAttributes = Optional<LeadAttributes,
  'id' | 'message' | 'engagement_status' | 'initial_email_id' | 'initial_message_id' | 'initial_email_sent_at' |
  'idempotency_key' | 'follow_up_due_at' | 'follow_up_status' | 'follow_up_claimed_at' | 'follow_up_attempts' | 'replied_at' | 'thank_you_status' | 'created_at' | 'updated_at'>;

export class Lead extends Model<LeadAttributes, LeadCreationAttributes> implements LeadAttributes {
  declare id: string; 
  declare idempotency_key: string | null;
  declare name: string; 
  declare phone: string; 
  declare email: string; 
  declare need: string;
  declare location: string; 
  declare message: string; 
  declare consent: boolean; 
  declare engagement_status: string;
  declare initial_email_id: string | null; 
  declare initial_message_id: string | null; 
  declare initial_email_sent_at: Date | null;
  declare follow_up_due_at: Date | null; 
  declare follow_up_status: string; 
  declare follow_up_claimed_at: Date | null;
  declare follow_up_attempts: number;
  declare replied_at: Date | null; 
  declare thank_you_status: string; 
  declare created_at: Date; 
  declare updated_at: Date;
}

Lead.init({
  id: { 
    type: DataTypes.BIGINT, 
    autoIncrement: true, 
    primaryKey: true 
  },
  idempotency_key: { type: DataTypes.STRING(128), allowNull: true, unique: true },
  name: { 
    type: DataTypes.STRING(150), 
    allowNull: false 
  }, 
  phone: { 
    type: DataTypes.STRING(24), 
    allowNull: false 
  },
  email: { 
    type: DataTypes.STRING(254), 
    allowNull: false 
  }, 
  need: { 
    type: DataTypes.STRING(120), 
    allowNull: false 
  },
  location: { 
    type: DataTypes.STRING(120), 
    allowNull: false 
  }, 
  message: { 
    type: DataTypes.STRING(500), 
    allowNull: false, 
    defaultValue: '' 
  },
  consent: { 
    type: DataTypes.BOOLEAN, 
    allowNull: false, 
    defaultValue: false 
  },
  engagement_status: { 
    type: DataTypes.STRING(40), 
    allowNull: false, 
    defaultValue: 'initial_email_pending' 
  },
  initial_email_id: { 
    type: DataTypes.STRING(200), 
    allowNull: true 
  }, 
  initial_message_id: { 
    type: DataTypes.STRING(500), 
    allowNull: true 
  },
  initial_email_sent_at: { 
    type: DataTypes.DATE, 
    allowNull: true 
  }, 
  follow_up_due_at: { 
    type: DataTypes.DATE, 
    allowNull: true 
  },
  follow_up_status: {
     type: DataTypes.STRING(40), 
     allowNull: false, 
     defaultValue: 'not_scheduled' 
    },
  follow_up_claimed_at: {
     type: DataTypes.DATE, 
     allowNull: true 
    }, 
  follow_up_attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  replied_at: {
     type: DataTypes.DATE, 
     allowNull: true 
    },
  thank_you_status: {
     type: DataTypes.STRING(40), 
     allowNull: false, 
     defaultValue: 'not_sent' 
    },
  created_at: {
     type: DataTypes.DATE, 
     allowNull: false 
    }, 
  updated_at: {
     type: DataTypes.DATE, 
     allowNull: false 
    },
}, {
  sequelize, modelName: 'Lead', tableName: 'leads', timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at',
  indexes: [
    { fields: ['email'] }, 
    { fields: ['follow_up_status', 'follow_up_due_at'] }
  ],
});

export async function createLead(input: LeadInput, idempotencyKey: string) {
  return sequelize.transaction(async (transaction) => {
    // Serialize identical requests briefly so double-clicks or a second tab
    // cannot create a second lead with a different client-generated key.
    const fingerprint = JSON.stringify([input.name, input.phone, input.email, input.need, input.location, input.message]);
    await sequelize.query('SELECT pg_advisory_xact_lock(hashtextextended($fingerprint, 0))', {
      bind: { fingerprint }, transaction,
    });
    const byKey = await Lead.findOne({ where: { idempotency_key: idempotencyKey }, transaction, lock: transaction.LOCK.UPDATE });
    if (byKey) return { id: byKey.id, created: false, status: byKey.engagement_status, initialEmailSent: Boolean(byKey.initial_email_sent_at), contact: { name: byKey.name, email: byKey.email } };
    const recentDuplicate = await Lead.findOne({
      where: {
        name: input.name, phone: input.phone, email: input.email, need: input.need,
        location: input.location, message: input.message, consent: true,
        created_at: { [Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
      order: [['created_at', 'DESC']], transaction, lock: transaction.LOCK.UPDATE,
    });
    if (recentDuplicate) {
      await addActivity(recentDuplicate.id, 'duplicate_submission_ignored', 'A matching appointment submission was deduplicated.', transaction);
      return { id: recentDuplicate.id, created: false, status: recentDuplicate.engagement_status, initialEmailSent: Boolean(recentDuplicate.initial_email_sent_at), contact: { name: recentDuplicate.name, email: recentDuplicate.email } };
    }
    const [lead, created] = await Lead.findOrCreate({
      where: { idempotency_key: idempotencyKey },
      defaults: { ...input, idempotency_key: idempotencyKey },
      transaction,
    });
    if (!created) return { id: lead.id, created: false, status: lead.engagement_status, initialEmailSent: Boolean(lead.initial_email_sent_at), contact: { name: lead.name, email: lead.email } };
    await addActivity(lead.id, 'lead_created', 'Appointment request saved; consent recorded.', transaction);
    return { id: lead.id, created: true, status: lead.engagement_status, initialEmailSent: Boolean(lead.initial_email_sent_at), contact: { name: lead.name, email: lead.email } };
  });
}

export async function markInitialEmailSent(leadId: string, emailId: string, messageId: string | null) {
  const sentAt = new Date();
  await sequelize.transaction(async (transaction) => {
    await Lead.update({
      engagement_status: 'initial_email_sent', 
      initial_email_id: emailId, 
      initial_message_id: messageId,
      initial_email_sent_at: sentAt, 
      follow_up_due_at: new Date(sentAt.getTime() + 30 * 60 * 1000),
      follow_up_status: 'pending',
    }, 
    { where: 
      { id: leadId },
       transaction 
      });
    await addActivity(leadId, 
      'initial_email_sent', 
      'Initial email sent successfully; follow-up scheduled for 30 minutes later.', 
      transaction);
  });
}

export async function claimInitialEmail(leadId: string) {
  return sequelize.transaction(async (transaction) => {
    const lead = await Lead.findByPk(leadId, { transaction, lock: transaction.LOCK.UPDATE });
    if (!lead) return false;
    const retryable = lead.engagement_status === 'initial_email_pending' ||
      (lead.engagement_status === 'failed' && lead.follow_up_status === 'not_scheduled');
    const staleSending = lead.engagement_status === 'initial_email_sending' &&
      lead.updated_at.getTime() < Date.now() - 5 * 60 * 1000;
    if (!retryable && !staleSending) return false;
    await lead.update({ engagement_status: 'initial_email_sending' }, { transaction });
    await addActivity(lead.id, 'initial_email_attempt_started', 'Initial confirmation email delivery attempt started.', transaction);
    return true;
  });
}

export async function markInitialEmailFailed(leadId: string, detail: string) {
  await sequelize.transaction(async (transaction) => {
    await Lead.update({ engagement_status: 'failed', follow_up_status: 'not_scheduled' }, { where: { id: leadId }, transaction });
    await addActivity(leadId, 'initial_email_failed', detail, transaction);
  });
}

export async function listLeads() {
  return Lead.findAll({
    attributes: ['id', 'name', 'email', 'phone', 'need', 'location', 'consent', 'engagement_status', 'initial_email_sent_at', 'follow_up_due_at', 'follow_up_status', 'replied_at', 'thank_you_status', 'created_at'],
    order: [['created_at', 'DESC']], limit: 500, raw: true,
  });
}

export async function recordReply(eventId: string, email: string, subject: string, referencedMessageIds: string[]) {
  return sequelize.transaction(async (transaction) => {
    const [, created] = await InboundEvent.findOrCreate({ where: { event_id: eventId }, defaults: { event_id: eventId }, transaction });
    if (!created) return { duplicate: true as const, lead: undefined };

    const lead = await Lead.findOne({
      where: {
        email: { [Op.iLike]: email }, initial_email_sent_at: { [Op.not]: null }, replied_at: null,
        ...(referencedMessageIds.length ? { initial_message_id: { [Op.in]: referencedMessageIds } } : {}),
      },
      order: [['initial_email_sent_at', 'DESC']], transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!lead) return { duplicate: false as const, lead: undefined };

    await lead.update({
      replied_at: new Date(), engagement_status: 'reply_received', follow_up_due_at: null,
      follow_up_status: ['pending', 'sending'].includes(lead.follow_up_status) ? 'cancelled' : lead.follow_up_status,
      thank_you_status: 'sending',
    }, { transaction });
    await addActivity(lead.id, 'reply_received', `Reply received: ${subject}`, transaction);
    return { duplicate: false as const, lead: { id: lead.id, name: lead.name, email: lead.email } };
  });
}

export async function markThankYou(leadId: string, status: 'sent' | 'failed', detail: string) {
  await sequelize.transaction(async (transaction) => {
    await Lead.update({ thank_you_status: status }, { where: { id: leadId }, transaction });
    await addActivity(leadId, status === 'sent' ? 'thank_you_sent' : 'thank_you_failed', detail, transaction);
  });
}
