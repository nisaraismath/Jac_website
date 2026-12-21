import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HeroBanner } from '../../src/sections/HeroBanner/components/HeroBanner';
import { NavBar } from '../../src/sections/NavBar/components/NavBar';
import { Introduction } from '../../src/sections/Introduction/components/Introduction';
import { Services } from '../../src/sections/Services/components/Services';
import { HowWeCare } from '../../src/sections/HowWeCare/components/HowWeCare';
import { Footer } from '../../src/sections/Footer/components/Footer';

test('hero actions navigate to the requested sections', async () => {
  const navigate = jest.fn();
  render(<HeroBanner onNavigate={navigate} />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('A more personal approach');
  await userEvent.click(screen.getByRole('button', { name: /book an appointment/i }));
  expect(navigate).toHaveBeenCalledWith('#appointment');
  await userEvent.click(screen.getByRole('button', { name: /meet our specialists/i }));
  expect(navigate).toHaveBeenCalledWith('#specialists');
});

test('navigation opens and selects a section', async () => {
  const navigate = jest.fn();
  render(<NavBar onNavigate={navigate} />);
  await userEvent.click(screen.getByRole('button', { name: /open navigation/i }));
  const nav = screen.getByRole('navigation', { name: /main navigation/i });
  await userEvent.click(within(nav).getByRole('button', { name: /services/i }));
  expect(navigate).toHaveBeenCalledWith('#services');
});

test('introduction video dialog opens and closes', async () => {
  render(<Introduction onNavigate={jest.fn()} />);
  expect(screen.getByText('Dubai Locations')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /play clinic introduction video/i }));
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /close video/i }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
});

test('service cards select care for booking', async () => {
  const choose = jest.fn();
  render(<Services onChooseService={choose} onNotify={jest.fn()} />);
  await userEvent.click(screen.getAllByRole('button', { name: /view details/i })[0]);
  expect(choose).toHaveBeenCalledWith('Women’s Health');
});

test('care options and dates can be selected and related sections render', async () => {
  render(<HowWeCare onNavigate={jest.fn()} onReadMore={jest.fn()} />);
  const option = screen.getAllByRole('button', { name: 'Choose your care' })[0];
  await userEvent.click(option);
  expect(option).toHaveAttribute('aria-pressed', 'true');
  const date = screen.getByRole('button', { name: 'Select day 21' });
  await userEvent.click(date);
  expect(date).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByText('Prof. Fadi Mirza')).toBeInTheDocument();
  expect(screen.getByText(/Adult Circumcision/)).toBeInTheDocument();
});

test('footer validates and accepts an email', async () => {
  const notify = jest.fn();
  render(<Footer onNotify={notify} />);
  await userEvent.click(screen.getByRole('button', { name: /subscribe/i }));
  expect(screen.getByRole('alert')).toHaveTextContent('Enter your email');
  await userEvent.type(screen.getByRole('textbox', { name: /email address/i }), 'person@example.com');
  await userEvent.click(screen.getByRole('button', { name: /subscribe/i }));
  expect(screen.getByRole('status')).toHaveTextContent(/subscribed/i);
  expect(notify).toHaveBeenCalled();
  expect(screen.getByRole('link', { name: /800-522823/ })).toHaveAttribute('href', 'tel:800522823');
});
