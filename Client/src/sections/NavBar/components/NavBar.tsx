import { useEffect, useState, type KeyboardEvent } from 'react';
import { AppBar, Button, IconButton, Menu, MenuItem } from '@mui/material';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { AnimatePresence, motion } from 'framer-motion';
import { Brand } from '../../../shared/components/Brand';
import type { NavBarProps } from '../types/navBar.types';
import { navLinks, regions } from '../data/navBarData';
import styles from '../navbar.module.css';

export function NavBar({ onNavigate }: NavBarProps) {
  const [regionAnchor, setRegionAnchor] = useState<HTMLElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('United Arab Emirates');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);

  const submitSearch = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter' || !search.trim()) return;
    const query = search.trim().toLowerCase();
    setMenuOpen(false);
    onNavigate(query.includes('doctor') || query.includes('specialist') ? '#specialists' : query.includes('appointment') ? '#appointment' : '#services');
  };

  const navigate = (selector: string) => {
    setMenuOpen(false);
    onNavigate(selector);
  };

  return (
    <>
      <AppBar position="fixed" elevation={0} className={`site-header ${styles.header} ${scrolled ? styles.scrolled : ''}`}>
        <div className="header-inner">
          <Brand />
          <div className="header-actions">
            <div className="region-search">
              <Button className="region-button" onClick={(event) => setRegionAnchor(event.currentTarget)} aria-haspopup="menu" aria-expanded={Boolean(regionAnchor)}>
                {selectedRegion === 'United Arab Emirates' && <img className="uae-flag" src="/assets/uae-flag.png" alt="" />} {selectedRegion === 'United Arab Emirates' ? 'UAE' : selectedRegion} <KeyboardArrowDownRoundedIcon fontSize="small" />
              </Button>
              <span className="header-divider" />
              <input aria-label="Search this page" placeholder="Search Here..." value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={submitSearch} />
            </div>
            <IconButton aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} className="menu-trigger" onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? <CloseRoundedIcon /> : <MenuRoundedIcon />}</IconButton>
            <Button className="button button-tan header-contact" onClick={() => navigate('#appointment')}>Contact us</Button>
          </div>
        </div>
      </AppBar>
      <Menu anchorEl={regionAnchor} open={Boolean(regionAnchor)} onClose={() => setRegionAnchor(null)}>
        {regions.map((region) => <MenuItem key={region} selected={selectedRegion === region} onClick={() => { setSelectedRegion(region); setRegionAnchor(null); }}>{region}</MenuItem>)}
      </Menu>
      <AnimatePresence>
        {menuOpen && (
          <motion.nav className={`nav-panel ${styles.menuPanel}`} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} aria-label="Main navigation">
            <IconButton className="nav-close" onClick={() => setMenuOpen(false)} aria-label="Close navigation"><CloseRoundedIcon /></IconButton>
            <div className="mobile-nav-tools">
              <Button className="mobile-region" onClick={(event) => setRegionAnchor(event.currentTarget)} aria-haspopup="menu" aria-expanded={Boolean(regionAnchor)}>
                {selectedRegion === 'United Arab Emirates' && <img className="uae-flag" src="/assets/uae-flag.png" alt="" />}{selectedRegion === 'United Arab Emirates' ? 'UAE' : selectedRegion}<KeyboardArrowDownRoundedIcon fontSize="small" />
              </Button>
              <input aria-label="Search this page" placeholder="Search Here..." value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={submitSearch} />
            </div>
            {navLinks.map(({ label, href }) => <button key={href} onClick={() => navigate(href)}>{label}<ArrowForwardRoundedIcon /></button>)}
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
