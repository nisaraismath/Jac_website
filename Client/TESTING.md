# Website testing

Run commands from `Client` after `npm ci`.

## Unit tests

```sh
npm test
npm run test:coverage
```

Jest and React Testing Library cover the navigation, hero, introduction video dialog, services, care options and calendar, specialists, articles, appointment form, footer and lead dashboard. API calls in unit tests are mocked. The coverage command writes a report to `coverage/`.

## Browser tests

Install Playwright's Firefox and WebKit engines with `npx playwright install firefox webkit`. Install stable Google Chrome and Microsoft Edge on the machine for their branded projects, or use Playwright's installation commands `npx playwright install chrome` and `npx playwright install msedge` on a dedicated test machine.

```sh
npm run test:browser
npm run test:browser -- --project=chrome-desktop
npm run test:browser:ui
```

The projects cover desktop Chrome, Edge, Firefox and WebKit, plus mobile viewports. Chrome and Edge use the installed browser channels. Playwright supplies its own Firefox and WebKit builds. WebKit is a Safari engine check and does not run the Safari application. Mobile projects emulate devices, with Firefox and Edge using touch-sized viewports. Use physical iOS Safari and Android browsers for device-specific verification.

Browser tests start Vite automatically and intercept appointment submissions so no real emails are sent. Install or update browser engines with the installed Playwright version. Update Chrome and Edge separately to check their latest stable releases.
