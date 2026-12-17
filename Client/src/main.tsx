import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import App from './App';

const theme = createTheme({
  palette: {
    primary: { main: '#557fa0', dark: '#315c7c' },
    secondary: { main: '#c1a28b' },
    background: { default: '#fff', paper: '#fff' },
    text: { primary: '#191a18', secondary: '#5d5c58' },
  },
  typography: {
    fontFamily: '"DM Sans", Arial, sans-serif',
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 18 },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </StrictMode>,
);
