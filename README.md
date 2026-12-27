# ProjectArapov
hello!
This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 18.0.4.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
# ArapovTestNew
# arapovtrade-clodflare

### Static asset retention across deployments

`npm run build` builds the static site, bundles the lazy indicator signal lab from the
shared CoinLore archive with `tools/build-signal-lab.mjs` and `tools/build-ai-trading.mjs`, and then runs
`tools/retain-bundles.mjs`. This preserves exact, content-hashed root-level
JavaScript/CSS assets from the current live deployment for 30 days after
retirement. The small `/assets/build-retention.json` inventory (noindex) is
generated during the build and reused on the next deployment. On the first
deployment, the script discovers the existing live import graph from the
homepage. It only fetches files that are missing from the new build, verifies
content type and checksums, and never copies HTML or fabricates missing assets.

A failed or inconsistent live asset check stops the deployment; the previous
version remains live. Retry after resolving the reported issue. Use
`ng build` alone for offline, local-only Angular work, not a production deploy.
The retention limits intentionally stop an unexpectedly large release instead
of silently evicting still-valid old assets. Historical files already absent
before this mechanism cannot be restored automatically.
