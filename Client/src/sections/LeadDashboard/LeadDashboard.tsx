import { Fragment, useCallback, useEffect, useState, type FormEvent } from 'react';
import { Alert, Button, TextField } from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import { apiRequest } from '../../shared/services/api';
import styles from './leadDashboard.module.css';

type Lead = {
  id: string; name: string; email: string; phone: string; need: string; location: string;
  engagement_status: string; initial_email_sent_at: string | null; follow_up_due_at: string | null;
  follow_up_status: string; replied_at: string | null; thank_you_status: string; created_at: string;
};
type Activity = { event_type: string; detail: string; created_at: string };

const statusLabel = (lead: Lead) => {
  if (lead.engagement_status === 'failed') return 'Failed';
  if (lead.replied_at) return 'Reply received';
  if (lead.follow_up_status === 'sent') return 'Follow-up sent';
  if (lead.follow_up_status === 'pending') return 'Follow-up pending';
  if (lead.initial_email_sent_at) return 'Initial email sent';
  return 'Email failed';
};

export function LeadDashboard() {
  const [token, setToken] = useState(() => sessionStorage.getItem('jac-dashboard-key') ?? '');
  const [draft, setDraft] = useState(token);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [activities, setActivities] = useState<Record<string, Activity[]>>({});
  const [expanded, setExpanded] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const loadLeads = useCallback(async (key: string) => {
    if (!key) return;
    setLoading(true); setError('');
    try {
      const result = await apiRequest<Lead[]>('/dashboard/leads', { headers: { Authorization: `Bearer ${key}` } });
      setLeads(result);
    } catch (loadError) { setError(loadError instanceof Error ? loadError.message : 'Could not load leads.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { if (token) void loadLeads(token); }, [token, loadLeads]);

  const openActivity = async (id: string) => {
    setExpanded((current) => current === id ? null : id);
    if (activities[id]) return;
    try {
      const result = await apiRequest<Activity[]>(`/dashboard/leads/${encodeURIComponent(id)}/activities`, { headers: { Authorization: `Bearer ${token}` } });
      setActivities((current) => ({ ...current, [id]: result }));
    } catch (loadError) { setError(loadError instanceof Error ? loadError.message : 'Could not load lead history.'); }
  };

  const saveKey = (event: FormEvent) => {
    event.preventDefault();
    sessionStorage.setItem('jac-dashboard-key', draft);
    setToken(draft);
  };

  return <main className={styles.root}>
    <header className={styles.header}>
      <a href="/" aria-label="Back to Jumeirah American Clinic"><ArrowBackRoundedIcon /> Clinic website</a>
      <div><p className="eyebrow">LEAD MANAGEMENT</p><h1>Appointment leads</h1></div>
      {token && <Button onClick={() => { sessionStorage.removeItem('jac-dashboard-key'); setToken(''); setLeads([]); }}>Sign out</Button>}
    </header>
    {!token ? <form className={styles.access} onSubmit={saveKey}>
      <h2>Dashboard access</h2><p>Enter the dashboard key configured on the server.</p>
      <TextField fullWidth type="password" label="Dashboard API key" value={draft} onChange={(event) => setDraft(event.target.value)} required />
      <Button variant="contained" type="submit">Open dashboard</Button>
    </form> : <section className={styles.panel}>
      <div className={styles.panelHeader}><div><h2>Leads</h2><p>{leads.length} recent requests</p></div><Button onClick={() => void loadLeads(token)} disabled={loading}>Refresh</Button></div>
      {error && <Alert severity="error">{error}</Alert>}
      <div className={styles.tableWrap}><table><thead><tr><th>Lead</th><th>Request</th><th>Engagement</th><th>Initial email</th><th>Follow-up</th><th>Reply</th><th>Activity</th></tr></thead>
        <tbody>{leads.map((lead) => <Fragment key={lead.id}>
          <tr key={lead.id}>
            <td><strong>{lead.name}</strong><span>{lead.email}</span><span>{lead.phone}</span></td>
            <td>{lead.need}<span>{lead.location}</span></td>
            <td><span className={`${styles.status} ${lead.engagement_status === 'failed' ? styles.failed : lead.replied_at ? styles.replied : ''}`}>{statusLabel(lead)}</span></td>
            <td>{lead.initial_email_sent_at ? `Sent · ${new Date(lead.initial_email_sent_at).toLocaleString()}` : 'Failed / not sent'}</td>
            <td>{lead.follow_up_status === 'pending' && lead.follow_up_due_at ? `Pending · ${new Date(lead.follow_up_due_at).toLocaleString()}` : lead.follow_up_status.replaceAll('_', ' ')}</td>
            <td>{lead.replied_at ? new Date(lead.replied_at).toLocaleString() : '—'}{lead.replied_at && <span>Thank-you: {lead.thank_you_status}</span>}</td>
            <td><Button size="small" onClick={() => void openActivity(lead.id)}>{expanded === lead.id ? 'Hide' : 'View'} history</Button></td>
          </tr>
          {expanded === lead.id && <tr key={`${lead.id}-activity`}><td colSpan={7}><ul className={styles.activity}>{(activities[lead.id] ?? []).map((item, index) => <li key={`${item.event_type}-${index}`}><strong>{item.event_type.replaceAll('_', ' ')}</strong><time>{new Date(item.created_at).toLocaleString()}</time><p>{item.detail}</p></li>)}</ul></td></tr>}
        </Fragment>)}</tbody>
      </table></div>
    </section>}
  </main>;
}
