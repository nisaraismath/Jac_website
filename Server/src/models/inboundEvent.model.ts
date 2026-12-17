import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../db.js';

export class InboundEvent extends Model {
  declare event_id: string;
  declare received_at: Date;
}

InboundEvent.init({
  event_id: {
    type: DataTypes.STRING(255),
    primaryKey: true
  },
  received_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
}, {
  sequelize, modelName: 'InboundEvent',
  tableName: 'inbound_events',
  timestamps: false
});
