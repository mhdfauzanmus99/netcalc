# CI stability patch (3.6.1)

CI-only update for application 3.6.0; production assets and cache version unchanged.

Replace `.github/workflows/ci.yml` and `scripts/browser-smoke.cjs` together. The test now starts and stops its own Python origin, verifies it is unreachable, then checks cached navigation and a new calculation in each browser. This tests origin unavailability, not full device airplane mode. Ubuntu 24.04 is pinned and unused Microsoft APT source files are removed from the temporary runner. Actual hosted browser results remain to be verified.
