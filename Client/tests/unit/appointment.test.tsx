import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppointmentForm } from '../../src/sections/AppointmentForm/components/AppointmentForm';
import { apiRequest } from '../../src/shared/services/api';

jest.mock('../../src/shared/services/api', () => ({ apiRequest: jest.fn() }));
const request = jest.mocked(apiRequest);

test('appointment form shows required field errors', async () => {
  render(<AppointmentForm onNotify={jest.fn()} />);
  await userEvent.click(screen.getByRole('button', { name: /request an appointment/i }));
  expect(screen.getByText('Enter your full name.')).toBeInTheDocument();
  expect(screen.getByText('Enter a valid UAE number after +971.')).toBeInTheDocument();
  expect(screen.getByText('Consent is required to submit this request.')).toBeInTheDocument();
  expect(request).not.toHaveBeenCalled();
});

test('appointment form submits valid details and reports success', async () => {
  request.mockResolvedValue({ leadId: '1', message: 'Saved' });
  const notify = jest.fn();
  render(<AppointmentForm initialService="Women’s Health" onNotify={notify} />);
  await userEvent.type(screen.getByRole('textbox', { name: /full name/i }), 'Nadia Ali');
  await userEvent.type(screen.getByRole('textbox', { name: /phone number/i }), '0501234567');
  await userEvent.type(screen.getByRole('textbox', { name: /email address/i }), 'nadia@example.com');
  await userEvent.click(screen.getByRole('combobox', { name: /preferred location/i }));
  await userEvent.click(screen.getByRole('option', { name: 'Jumeirah' }));
  await userEvent.click(screen.getByRole('checkbox', { name: /i consent/i }));
  await userEvent.click(screen.getByRole('button', { name: /request an appointment/i }));
  await waitFor(() => expect(request).toHaveBeenCalled());
  const [, options] = request.mock.calls[0];
  expect(JSON.parse(String(options?.body))).toMatchObject({ name: 'Nadia Ali', phone: '+971 501234567', consent: true, location: 'Jumeirah' });
  expect(notify).toHaveBeenCalledWith(expect.stringContaining('Appointment request sent'));
});

test('appointment submission failure remains visible', async () => {
  request.mockRejectedValue(new Error('Request failed'));
  render(<AppointmentForm initialService="Women’s Health" onNotify={jest.fn()} />);
  await userEvent.type(screen.getByRole('textbox', { name: /full name/i }), 'Nadia Ali');
  await userEvent.type(screen.getByRole('textbox', { name: /phone number/i }), '0501234567');
  await userEvent.type(screen.getByRole('textbox', { name: /email address/i }), 'nadia@example.com');
  await userEvent.click(screen.getByRole('combobox', { name: /preferred location/i }));
  await userEvent.click(screen.getByRole('option', { name: 'Jumeirah' }));
  await userEvent.click(screen.getByRole('checkbox', { name: /i consent/i }));
  await userEvent.click(screen.getByRole('button', { name: /request an appointment/i }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Request failed');
});
