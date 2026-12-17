import { DataTypes, Model, type Optional, type Transaction } from 'sequelize';
import { sequelize } from '../db.js';

interface ActivityAttributes {
  id: string;
  lead_id: string;
  event_type: string;
  detail: string;
  created_at: Date;
}

export class LeadActivity extends Model<ActivityAttributes, Optional<ActivityAttributes, 'id' | 'created_at'>> implements ActivityAttributes {
  declare id: string; declare lead_id: string; declare event_type: string; declare detail: string; declare created_at: Date;
}

LeadActivity.init({
  id: { type: DataTypes.BIGINT, autoIncrement: true, primaryKey: true },
  lead_id: { type: DataTypes.BIGINT, allowNull: false },
  event_type: { type: DataTypes.STRING(80), allowNull: false },
  detail: { type: DataTypes.TEXT, allowNull: false },
  created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
  sequelize, modelName: 'LeadActivity',
  tableName: 'lead_activities',
  timestamps: false
});

export async function addActivity(leadId: string | number, eventType: string, detail: string, transaction?: Transaction) {
  await LeadActivity.create({ lead_id: String(leadId), event_type: eventType, detail }, { transaction });
}

export async function listLeadActivities(leadId: string) {
  return LeadActivity.findAll({ where: { lead_id: leadId }, order: [['created_at', 'DESC']], raw: true });
}
