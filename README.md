# NetCalc — Network Engineer Toolkit
[![NetCalc CI](https://github.com/mhdfauzanmus99/netcalc/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/mhdfauzanmus99/netcalc/actions/workflows/ci.yml)

[![Release](https://img.shields.io/github/v/release/mhdfauzanmus99/netcalc?style=flat-square&display_name=tag)](https://github.com/mhdfauzanmus99/netcalc/releases/latest)![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)
![PWA](https://img.shields.io/badge/PWA-Supported-purple?style=flat-square)
![Dependencies](https://img.shields.io/badge/Runtime_dependencies-0-brightgreen?style=flat-square)
![Privacy](https://img.shields.io/badge/Processing-Client_side-blue?style=flat-square)
![Offline](https://img.shields.io/badge/Offline-Supported-brightgreen?style=flat-square)

Free, lightweight, privacy-first networking tools built with HTML, CSS and vanilla JavaScript.

**[Live demo](https://ipcal.mhdfauzanmus.fyi/)** · Version 3.6.0 · MIT License

## Features

- IPv4/IPv6 subnet calculations, collapsible reference tables (common or full prefix lists), subnet splitting and IP comparison.
- IPv4 VLSM planner with mixed CIDR and host-count requests, remaining CIDRs and CSV export.
- Exact IPv4/IPv6 route aggregation and IPv4 customer handover generator.
- MTU/MSS estimates with stacked encapsulations, L2TP/IPsec and configurable overhead.
- Bandwidth, transfer duration, utilisation, data consumption and unit conversion.
- SLA availability, downtime budgets, calendar-month or custom reporting periods and UTC incident timestamps.
- MAC format conversion, address classification, random locally administered unicast MAC generation and Modified EUI-64 IPv6 address derivation.
- Copy controls, responsive layout, themes and installable offline PWA.

## Run locally

Serve the application directory with any static HTTP server. For example, if Python 3 is installed:

```sh
python3 -m http.server 8080
```

Visit `http://localhost:8080`. No build step, backend, database or package installation is needed. PWA installation and service workers require HTTPS or localhost in a supported browser.

## Deploy on Debian/Apache

Install Apache (`sudo apt install apache2`). Copy `index.html`, `app-v360.css`, `app-v360.js`, `pwa-v360.js`, `sw.js`, `manifest.webmanifest` and the three PNG icons into the dedicated document root. Set file permissions to 644 and directory permissions to 755. The included `apache-netcalc.conf` is an optional strict security configuration for `/var/www/html`; review it, enable `mod_headers`, install it in `/etc/apache2/conf-available/`, enable it with `a2enconf apache-netcalc`, then run `apache2ctl configtest` before reloading Apache. Use HTTPS publicly. Disable proxy script injection that conflicts with CSP. Revalidate HTML and service worker files on upgrades; retain old versioned assets during migration.

## PWA updates

The application status panel shows the loaded version, network status and verified offline assets. Use Check for updates while online. A verified newer waiting worker can be activated explicitly; the page reloads once when the new controller takes over. If upgrading from an older build and its update button is stuck, close every NetCalc tab and installed window, then reopen online. As a last resort clear site data for NetCalc (this removes its offline cache and preferences).

## Privacy and limitations

Calculations run locally in the browser. The application does not intentionally send entered addresses to external APIs. Hosting providers may collect ordinary request logs and security telemetry. Theme preferences are stored locally; offline assets are cached by the service worker. MTU and bandwidth estimates are not live measurements. SLA results assume continuous service and user-supplied counted downtime; contractual exclusions and start criteria must be verified. Verify calculations before production use; route aggregation does not verify routing policy or next hops.

## Tests

Run `node --test tests/*.test.cjs` with Node.js 20+; no npm dependencies. Browser and device testing is still required, particularly for CSP, clipboard, CSV and service worker updates.

## Credits

- **Fauzan Mustaffa** — project creator, maintainer, networking requirements, deployment and testing.
- **ChatGPT (OpenAI)** — AI-assisted coding, calculations, interface design, documentation and troubleshooting.

This project was developed collaboratively with AI assistance; it is independently maintained and is not an official OpenAI product or endorsement.

## License

MIT; see [LICENSE](LICENSE).

## Automated quality checks (CI)

GitHub Actions runs the Node tests, JavaScript syntax checks, deployment archive validation and Playwright smoke tests on Chromium, Firefox and WebKit on pushes and pull requests. See the **Actions → NetCalc CI** tab for the actual status. WebKit is a useful Safari-engine proxy, not a substitute for physical Safari/iOS testing. Browser smoke tests cover core calculator navigation, references, VLSM, route summary, CSP and offline reload; they do not cover every UI interaction.

To build the deployment archive locally, run `python3 scripts/package.py`. It writes a versioned ZIP to `dist/` with 0644 permissions. GitHub Actions also uploads the ZIP as a workflow artifact; publishing a GitHub Release and deploying to Apache remain manual. Test-only dependencies are not included in production.
