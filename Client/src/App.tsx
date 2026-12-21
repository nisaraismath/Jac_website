import { useRef, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';
import { useReducedMotion } from 'framer-motion';
import { AppointmentForm } from './sections/AppointmentForm/components/AppointmentForm';
import { LeadDashboard } from './sections/LeadDashboard/LeadDashboard';
import { Footer } from './sections/Footer/components/Footer';
import { HeroBanner } from './sections/HeroBanner/components/HeroBanner';
import { HowWeCare } from './sections/HowWeCare/components/HowWeCare';
import { Introduction } from './sections/Introduction/components/Introduction';
import { NavBar } from './sections/NavBar/components/NavBar';
import { Services } from './sections/Services/components/Services';
import { usePageAnimations } from './shared/hooks/usePageAnimations';
import './styles.css';

function App() {
  const appRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [toast, setToast] = useState('');
  const [selectedService, setSelectedService] = useState('');

  usePageAnimations(appRef, Boolean(prefersReducedMotion));

  if (window.location.pathname === '/dashboard') return <LeadDashboard />;

  const scrollTo = (selector: string) => {
    document.querySelector<HTMLElement>(selector)?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const chooseService = (service: string) => {
    setSelectedService(service);
    scrollTo('#appointment');
  };

  return (
    <>
      <main ref={appRef} id="top">
        <NavBar onNavigate={scrollTo} />
        <HeroBanner onNavigate={scrollTo} />
        <Introduction onNavigate={scrollTo} />
        <Services onChooseService={chooseService} onNotify={setToast} />
        <HowWeCare onNavigate={scrollTo} onReadMore={() => setToast('This article will be available soon.')} />
        <AppointmentForm initialService={selectedService} onNotify={setToast} />
      </main>
      <Footer onNotify={setToast} />
      <Snackbar open={Boolean(toast)} autoHideDuration={6000} onClose={() => setToast('')} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={/could not|failed|error/i.test(toast) ? 'error' : 'success'} variant="filled" onClose={() => setToast('')}>{toast}</Alert>
      </Snackbar>
    </>
  );
}

export default App;
