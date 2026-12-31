# Access Widget

An accessibility options panel you can add to any website with one script. No dependencies, no account, no calls to outside services. Visitor choices are stored only in their own browser.

**It does not make a site WCAG or AODA compliant.** It helps visitors adjust a page. The site's own code and content still have to meet the standard. Don't sell or describe it as compliance.

## Add it to a site

1. Upload `access-widget.js` to the site.
2. Paste this before `</body>` on every page and fill in the details:

```html
<script>
  window.AccessWidgetConfig = {
    organization: 'Client Name',
    contactEmail: 'accessibility@client.ca',
    contactPhone: '905-555-0100',
    statementDate: '2026-12-30',
    color: '#1b3a6b'
  };
</script>
<script src="/access-widget.js" defer></script>
```

Never edit `access-widget.js` for one client. Everything site-specific goes in the config.
Remove any other accessibility overlay first; two at once will conflict.

## Settings

| Setting | Default | What it does |
|---|---|---|
| `organization`, `contactEmail`, `contactPhone`, `statementDate` | empty | Fill in the built-in accessibility statement |
| `contactUrl` | empty | Your contact page, linked in the statement. Starts with `https://` or `/` |
| `knownIssues` | `[]` | List of known problems shown in the statement |
| `statementUrl` | empty | Link to your own statement page instead |
| `color` | `#1b3a6b` | Brand colour as a hex code. Text on it is set to black or white automatically |
| `position`, `offsetX`, `offsetY`, `size` | `right`, 20, 20, 52 | Button placement in pixels |
| `language` | `auto` | Follows the page's `lang`. English and French are built in |
| `translations` | `{}` | Add a language: `{ es: { _name: 'Español', title: '…' } }` |
| `usefulLinks` | from site menu | `[{ label: 'Contact', url: '/contact' }]` |
| `mainSelector` | found automatically | Main content area, if the site has no `<main>` |
| `hideFeatures` | `[]` | Leave features out, e.g. `['cursor', 'profile_older']` |
| `autoFixes` | `true` | See below |
| `skipLinks` | `true` | Keyboard links at the top of the page |

To open the panel from a footer link, add `data-access-widget-open` to it.

## Automatic fixes

Only applied where something is missing and the answer is already on the page: names for social, email and phone icon links, field labels taken from placeholders, a main landmark, frame titles, keyboard access for clickable boxes, and pinch zoom. It never guesses image descriptions.

Run `AccessWidget.report()` in the browser console to list what was filled in and what still needs a person. It is a quick aid, not an audit.

## Known limits

- Canvas, WebGL and scripted animation (GSAP, three.js) can't be stopped from outside. Have the site listen for it:
  `document.addEventListener('accesswidget:change', e => { if (e.detail.stopMotion) { /* pause */ } })`
- Animated GIFs and logo contrast plates only work for images on the same domain.
- YouTube videos can only be muted if the embed has `enablejsapi=1`.
- Content inside iframes is not restyled.

## WordPress

`wordpress/dist/` holds the installable plugin. It carries the same `access-widget.js`, unchanged, and adds a settings screen.

1. Turn off any other accessibility overlay on the site.
2. Plugins > Add New > Upload Plugin, choose the zip, then activate.
3. Settings > Accessibility panel: fill in the contact email, phone or contact page and save.
4. Clear the site's page cache if it has one.

- `[access_widget_link label="Accessibility options"]` adds a button that opens the panel.
- Developers can use the `hwaw_load` filter to skip pages and `hwaw_config` to add settings the screen doesn't offer, such as `translations`.
- Deactivating keeps the settings. Deleting the plugin removes them.
- Sites check this repository's releases for updates about twice a day and show the usual "update available" notice. This needs plugin 0.1.3 or newer and WordPress 5.8 or newer. Automatic updates are off unless someone turns them on for the plugin.
- An older copy (0.1.2 or earlier) has to be updated by hand once: upload the new zip and choose "Replace current".
- The check is made by the site's server, not by visitors' browsers, and sends no site address or visitor details. Installing an update downloads the zip the way WordPress downloads any plugin, which does include the site's address.

### Releasing a new version

Publishing a release offers it to every site that has the plugin, so test the zip on a site first.

1. Set the same new version number in `access-widget.js` and in `wordpress/hyperweb-access-widget/hyperweb-access-widget.php` (twice), and describe the changes at the top of `CHANGELOG.md`.
2. Run `bash wordpress/build.sh`. It refuses to build if the versions differ or the changelog has no entry.
3. On GitHub, draft a new release with the tag `v` plus the version, such as `v0.1.3`. Attach both files from `wordpress/dist/`: the zip and `update.json`.
4. Publish it as the latest release. Update one site, check it, then update the rest.

To withdraw a bad release, publish a fixed one with a higher number. Sites never go back to a lower version by themselves.

## Testing

Serve this folder and open `demo.html?test` in a visible tab. Results appear in the console and in `window.testResults`.

```bash
python3 -m http.server 8792
```
