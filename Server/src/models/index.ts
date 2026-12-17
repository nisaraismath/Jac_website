import { Lead } from './lead.model.js';
import { LeadActivity } from './activity.model.js';
import { InboundEvent } from './inboundEvent.model.js';

Lead.hasMany(LeadActivity, { foreignKey: 'lead_id', onDelete: 'CASCADE', hooks: true });
LeadActivity.belongsTo(Lead, { foreignKey: 'lead_id' });

export { Lead, LeadActivity, InboundEvent };
