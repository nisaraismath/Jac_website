import { listLeadActivities } from '../models/activity.model.js';
import { listLeads } from '../models/lead.model.js';

export const listDashboardLeads = () => listLeads();
export const listActivities = (leadId: string) => listLeadActivities(leadId);
