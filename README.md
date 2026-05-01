# Hostplus LIFE Prototype

A mobile-first stakeholder demo prototype for the Hostplus LIFE retirement journey.

## Run locally

```bash
npm install
npm run dev
```

Demo fixtures are selected with `?member=linda`, `?member=tom`, or `?member=margaret`.

## Publish to GitHub Pages

The app has a Pages build mode that sets the correct `/life-tool-prototype/` base path and copies
`index.html` to `404.html` so direct route links can refresh cleanly.

```bash
npm run build:pages
```

## Reference context

- Hostplus public retirement account page and public logo asset.
- Hostplus Retirement Accounts PDS for pension/account placeholder context.
- Services Australia Age Pension pages for current Australian pension context.
