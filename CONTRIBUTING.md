# Contributing

Hey! Thanks for contributing!

## Issues and proposals

Keep proposals focused on prefixing selectors to scope stylesheets. In an
[issue](https://github.com/RadValentin/postcss-prefix-selector/issues/new),
include a small CSS input, the plugin options, and the output you expect. For a
bug, include the actual output and the PostCSS and plugin versions. For a
feature, explain the use case and why the existing options don't cover it.

## Pull requests and testing

Keep each pull request focused on one change. Add or update Mocha tests for
behavior changes, and update the README if the way people use the plugin
changes. Check that any new examples run as written.

Install the development dependencies with `npm ci` before running the tests.

Run `npm test` for the standard test output. Run `npm run test:ci` to also write
XML test results to `test-results/mocha.xml`, which CircleCI uploads.
