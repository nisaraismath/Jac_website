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

const engagementFilters = [
  { id: 'initial', label: 'Initial email sent', matches: (lead: Lead) => Boolean(lead.initial_email_sent_at) },
  { id: 'reply', label: 'Reply received', matches: (lead: Lead) => Boolean(lead.replied_at) },
  { id: 'pending', label: 'Follow-up pending', matches: (lead: Lead) => ['pending', 'sending'].includes(lead.follow_up_status) },
  { id: 'sent', label: 'Follow-up sent', matches: (lead: Lead) => lead.follow_up_status === 'sent' },
  { id: 'failed', label: 'Failed', matches: (lead: Lead) => lead.engagement_status === 'failed' || lead.follow_up_status === 'failed' || lead.thank_you_status === 'failed' },
] as const;
type EngagementFilter = typeof engagementFilters[number]['id'] | 'all';

const statusLabel = (lead: Lead) => {
  if (lead.engagement_status === 'failed' || lead.follow_up_status === 'failed' || lead.thank_you_status === 'failed') return 'Failed';
  if (lead.replied_at) return 'Reply received';
  if (lead.follow_up_status === 'sent') return 'Follow-up sent';
  if (lead.follow_up_status === 'pending') return 'Follow-up pending';
  if (lead.initial_email_sent_at) return 'Initial email sent';
  return 'Initial email pending';
};

export function LeadDashboard() {
  const [token, setToken] = useState(() => sessionStorage.getItem('jac-dashboard-key') ?? '');
  const [draft, setDraft] = useState(token);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [activities, setActivities] = useState<Record<string, Activity[]>>({});
  const [expanded, setExpanded] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<EngagementFilter>('all');
  const [historyLoading, setHistoryLoading] = useState<string | null>(null);

  const loadLeads = useCallback(async (key: string) => {
    if (!key) return;
    setLoading(true); setError('');
    try {
      const result = await apiRequest<Lead[]>('/dashboard/leads', { headers: { Authorization: `Bearer ${key}` } });
      setLeads(result);
      setActivities({});
      setExpanded(null);
    } catch (loadError) { setError(loadError instanceof Error ? loadError.message : 'Could not load leads.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { if (token) void loadLeads(token); }, [token, loadLeads]);

  const openActivity = async (id: string) => {
    if (expanded === id) { setExpanded(null); return; }
    setExpanded(id);
    if (activities[id]) return;
    setHistoryLoading(id);
    try {
      const result = await apiRequest<Activity[]>(`/dashboard/leads/${encodeURIComponent(id)}/activities`, { headers: { Authorization: `Bearer ${token}` } });
      setActivities((current) => ({ ...current, [id]: result }));
    } catch (loadError) { setError(loadError instanceof Error ? loadError.message : 'Could not load lead history.'); }
    finally { setHistoryLoading((current) => current === id ? null : current); }
  };

  const saveKey = (event: FormEvent) => {
    event.preventDefault();
    sessionStorage.setItem('jac-dashboard-key', draft);
    setToken(draft);
  };

  const activeFilter = engagementFilters.find((item) => item.id === filter);
  const visibleLeads = activeFilter ? leads.filter(activeFilter.matches) : leads;

  return <main className={styles.root}>
    <header className={styles.header}>
      <a href="/" aria-label="Back to Jumeirah American Clinic"><ArrowBackRoundedIcon /> Clinic website</a>
      <div><p className="eyebrow">LEAD MANAGEMENT</p><h1>Appointment leads</h1></div>
      {token && <Button onClick={() => { sessionStorage.removeItem('jac-dashboard-key'); setToken(''); setDraft(''); setLeads([]); setActivities({}); setExpanded(null); setFilter('all'); setError(''); }}>Sign out</Button>}
    </header>
    {!token ? <form className={styles.access} onSubmit={saveKey}>
      <h2>Dashboard access</h2><p>Enter the dashboard key configured on the server.</p>
      <TextField fullWidth type="password" label="Dashboard API key" value={draft} onChange={(event) => setDraft(event.target.value)} required />
      <Button variant="contained" type="submit">Open dashboard</Button>
    </form> : <>
      <section className={styles.summary} aria-label="Engagement summary">
        <h2>Engagement overview</h2>
        <p>Counts for the latest {leads.length} requests. A lead can appear in more than one status.</p>
        <div className={styles.summaryGrid}>
          <button type="button" className={styles.summaryCard} aria-pressed={filter === 'all'} onClick={() => { setFilter('all'); setExpanded(null); }}>
            <span>All leads</span><strong>{leads.length}</strong>
          </button>
          {engagementFilters.map((item) => <button type="button" className={styles.summaryCard} key={item.id}
            aria-pressed={filter === item.id} onClick={() => { setFilter(item.id); setExpanded(null); }}>
            <span>{item.label}</span><strong>{leads.filter(item.matches).length}</strong>
          </button>)}
        </div>
      </section>
      <section className={styles.panel}>
      <div className={styles.panelHeader}><div><h2>Leads</h2><p>{visibleLeads.length} {filter === 'all' ? 'recent' : 'matching'} requests</p></div><Button onClick={() => void loadLeads(token)} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh'}</Button></div>
      {error && <Alert severity="error">{error}</Alert>}
      {!loading && visibleLeads.length === 0 && <p role="status">No leads match this view.</p>}
      <div className={styles.tableWrap}><table><thead><tr><th>Lead</th><th>Request</th><th>Engagement</th><th>Initial email</th><th>Follow-up</th><th>Reply</th><th>Activity</th></tr></thead>
        <tbody>{visibleLeads.map((lead) => <Fragment key={lead.id}>
          <tr key={lead.id}>
            <td><strong>{lead.name}</strong><span>{lead.email}</span><span>{lead.phone}</span></td>
            <td>{lead.need}<span>{lead.location}</span></td>
            <td><span className={`${styles.status} ${lead.engagement_status === 'failed' ? styles.failed : lead.replied_at ? styles.replied : ''}`}>{statusLabel(lead)}</span></td>
            <td>{lead.initial_email_sent_at ? `Sent · ${new Date(lead.initial_email_sent_at).toLocaleString()}` : 'Failed / not sent'}</td>
            <td>{lead.follow_up_status === 'pending' && lead.follow_up_due_at ? `Pending · ${new Date(lead.follow_up_due_at).toLocaleString()}` : lead.follow_up_status.replaceAll('_', ' ')}</td>
            <td>{lead.replied_at ? new Date(lead.replied_at).toLocaleString() : '—'}{lead.replied_at && <span>Thank-you: {lead.thank_you_status}</span>}</td>
            <td><Button size="small" onClick={() => void openActivity(lead.id)}>{expanded === lead.id ? 'Hide' : 'View'} history</Button></td>
          </tr>
          {expanded === lead.id && <tr key={`${lead.id}-activity`}><td colSpan={7}>
            {historyLoading === lead.id ? <p role="status">Loading history…</p> :
              activities[lead.id]?.length ? <ol className={styles.activity}>{activities[lead.id].map((item, index) => <li key={`${item.event_type}-${index}`}><strong>{item.event_type.replaceAll('_', ' ')}</strong><time dateTime={item.created_at}>{new Date(item.created_at).toLocaleString()}</time><p>{item.detail}</p></li>)}</ol> :
              <p>No activity history available.</p>}
          </td></tr>}
        </Fragment>)}</tbody>
      </table></div>
    </section></>}
  </main>;
}
