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
  engagement_status: string; 
  initial_email_id: string | null; 
  initial_message_id: string | null;
  initial_email_sent_at: Date | null; 
  follow_up_due_at: Date | null; 
  follow_up_status: string;
  follow_up_claimed_at: Date | null; 
  replied_at: Date | null; 
  thank_you_status: string;
  created_at: Date; updated_at: Date;
}

type LeadCreationAttributes = Optional<LeadAttributes,
  'id' | 'message' | 'engagement_status' | 'initial_email_id' | 'initial_message_id' | 'initial_email_sent_at' |
  'follow_up_due_at' | 'follow_up_status' | 'follow_up_claimed_at' | 'replied_at' | 'thank_you_status' | 'created_at' | 'updated_at'>;

export class Lead extends Model<LeadAttributes, LeadCreationAttributes> implements LeadAttributes {
  declare id: string; 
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

export async function createLead(input: LeadInput) {
  return sequelize.transaction(async (transaction) => {
    const lead = await Lead.create(input, { transaction });
    await addActivity(lead.id, 'lead_created', 'Appointment request saved; consent recorded.', transaction);
    return lead.id;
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
