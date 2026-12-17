# Jumeirah American Clinic landing page

Frontend starter built with React, Vite, TypeScript, MUI, GSAP, and Framer Motion.

## Run locally

```bash
npm install
npm run dev
```

## Current scope

The responsive landing page includes the supplied design imagery, navigation, hero, clinic introduction and stats, service carousel, care cards, specialists, articles, appointment form, and footer. The appointment form validates required fields and consent on the client; it currently shows a demo confirmation and is not connected to the Express/PostgreSQL workflow yet. The video is a placeholder modal, and the brochure is a downloadable placeholder HTML page.

## Source layout

Each page section keeps its React components, content data, TypeScript types, and CSS module together:

```text
src/
  sections/
    NavBar/{components,data,types,navbar.module.css}
    HeroBanner/{components,data,types,heroBanner.module.css}
    Introduction/{components,data,types,introduction.module.css}
    Services/{components,data,types,services.module.css}
    HowWeCare/{components,data,types,howWeCare.module.css}
    Specialists/{components,data,types,specialists.module.css}
    Articles/{components,data,types,articles.module.css}
    AppointmentForm/{components,data,types,appointmentForm.module.css}
    Footer/{components,data,types,footer.module.css}
  shared/{components,hooks,types}
  App.tsx
  main.tsx
```

`App.tsx` composes the sections and handles shared navigation and notifications. Each section owns its state and behavior. Section-specific layout, component, and responsive rules live in the corresponding CSS module and are scoped under that section’s local root class. `styles.css` is limited to theme tokens, resets, shared layout/button utilities, and reduced-motion defaults.

Design assets supplied with the assessment are in `public/assets`. The appointment form includes email and consent fields because the backend workflow in the brief requires them.
