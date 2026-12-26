# Project release checklist

For each new project, record the owner, release revision, public URL, test evidence and recovery target. Mark each applicable item as passed, pending or blocked. Record why a control does not apply. Never put customer data or credentials in this file.

## How I write the README

* Start with the question that led me to build the project. Give the reader one concrete example to try.
* Explain my approach in the first person. Name the constraints, the options I considered and why I chose the implementation. Credit collaborators and distinguish my work from theirs.
* Pair each important decision with a link to the code, tests, measurement or research that supports it.
* Report what actually ran, on which data or devices, and where the results may be misleading. Separate automated checks from real user evaluation.
* Document privacy, accessibility, deployment, maintenance and recovery as they apply. Name unfinished checks honestly. Close with the next experiment and reproducible setup steps.

## Build and verify

* [ ] Reproduce the build from a clean checkout. Pin dependencies and run a dependency audit. Check tracked files for secrets and unexpected assets. Revoke and rotate exposed keys immediately.
* [ ] Automate unit tests, smoke tests for critical journeys and regression checks for past mistakes. Require checks before deployment.
* [ ] Run a preview or staging build first. Exercise mobile, tablet and desktop layouts, real devices, slow connections and offline failure. Test keyboard navigation, focus, contrast, zoom, screen readers and reduced motion.
* [ ] Test loading, empty, invalid input, network failure, missing page and server error states. Verify graceful recovery and safe retries.
* [ ] Set performance budgets. Optimise images, fonts and caching. Measure real page loads after release.
* [ ] Confirm titles, visible answers to likely questions, headings, canonical URLs, sitemap, host level robots policy, structured data, favicon and social preview.

## Protect users and operations

* [ ] Confirm domain ownership and HTTPS. For email delivery, configure SPF, DKIM and DMARC and test verification, bounces and password reset.
* [ ] Test authentication, ownership and authorisation on each endpoint. Limit request sizes and rates. Exercise account and data deletion.
* [ ] Define retention, consent and privacy terms. Verify cookie choices where needed. Keep message bodies, secrets and sensitive fields out of logs.
* [ ] Test an encrypted backup and isolated restore against a documented recovery target before relying on a database.
* [ ] Set spending limits, billing alerts and quotas before connecting paid services.
* [ ] Document what analytics are necessary. Configure error tracking, redacted logs, uptime checks, alert ownership and a test alert where appropriate.
* [ ] For AI features, separate behavioural tests from quality evaluations. Check untrusted prompts, tool access, context limits, model outages and safe fallback.

## Release and recover

* [ ] Publish only the intended assets. Record a known working revision. Run a live smoke check and confirm the release in a fresh browser.
* [ ] Rehearse rollback. Revert the problematic change in a new commit, run the full suite and deploy the known working version. Verify the restored release. Include data migration recovery if applicable.
* [ ] Document setup, architecture, tests, limitations and contact information in the README. Schedule a review of unresolved items.

## Aftertone v0.1 example

| Area | Evidence or next action |
| --- | --- |
| Code and browser checks | Run npm run check. Includes unit, regression and release checks, browser widths 320, 390, 768 and 1400, a request delay at 390, motion preference, reset and storage checks. Viewport emulation does not replace physical devices. |
| Delivery | The release workflow checks pull requests and main, deploys only site/ from main, then checks the public page. Check workflow history for the result. The local preview is the staging equivalent. |
| Monitoring | Test runs record page load time and enforce an asset budget. The workflow checks availability after deployment. There is no continuous monitor or external alert delivery configured. |
| Privacy | No analytics SDK, cookies or user accounts. The privacy dialogue describes local processing. Host logs are outside the app. The app has no external API, model credentials, paid usage, database, email service or private endpoints. |
| Discovery | Includes canonical metadata, sitemap, social image, structured data and a project robots file. Only the domain owner can control the root robots policy. No custom domain. |
| Research | Fixed fixtures protect code behaviour. Human evaluation is pending. User input is treated as text. No prompt engine or model service is connected. |
| Further validation | Physical devices, additional browser engines, screen reader testing, a rollback rehearsal and ongoing monitoring remain open. |
