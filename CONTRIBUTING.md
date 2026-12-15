# Contributing

## Publishing

Publishing happens only through this repository's CI (GitHub Actions, Trusted Publishing with provenance, required for n8n verification). Bump `version` in `package.json` in a PR and merge it into `main`; the CI publishes when the version is new. **Do not run `npm publish` by hand**: the package would ship without provenance and n8n verification would fail.
