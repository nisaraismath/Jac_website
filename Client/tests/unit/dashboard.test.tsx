import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LeadDashboard } from '../../src/sections/LeadDashboard/LeadDashboard';
import { apiRequest } from '../../src/shared/services/api';

jest.mock('../../src/shared/services/api', () => ({ apiRequest: jest.fn() }));
const request = jest.mocked(apiRequest);

afterEach(() => sessionStorage.clear());

test('dashboard displays leads and their activity history', async () => {
  request.mockResolvedValueOnce([{
    id: '1', name: 'Nadia Ali', email: 'nadia@example.com', phone: '+971 501234567',
    need: 'Women’s Health', location: 'Jumeirah', engagement_status: 'initial_email_sent',
    initial_email_sent_at: '2026-01-01T10:00:00Z', follow_up_due_at: '2026-01-01T10:30:00Z',
    follow_up_status: 'pending', replied_at: null, thank_you_status: 'not_sent', created_at: '2026-01-01T10:00:00Z',
  }]);
  request.mockResolvedValueOnce([{ event_type: 'lead_created', detail: 'Request saved', created_at: '2026-01-01T10:00:00Z' }]);
  render(<LeadDashboard />);
  await userEvent.type(screen.getByLabelText(/Dashboard API key/), 'example-key');
  await userEvent.click(screen.getByRole('button', { name: 'Open dashboard' }));
  expect(await screen.findByText('Nadia Ali')).toBeInTheDocument();
  expect(screen.getByRole('region', { name: 'Engagement summary' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /follow-up pending/i })).toHaveTextContent('1');
  await userEvent.click(screen.getByRole('button', { name: 'View history' }));
  await waitFor(() => expect(screen.getByText('Request saved')).toBeInTheDocument());
});
