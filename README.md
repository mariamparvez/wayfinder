# Wayfinder

A mobile-first prototype that helps students pick places and courses on a map, compare universities, choose a payment plan, and track their seat, visa, stay and loan help. Designed by [Mariam Parvez](http://mariamparvez.in).

- Landing page: https://mariamparvez.github.io/wayfinder/
- Prototype: https://mariamparvez.github.io/wayfinder/finder.html
- Case study: https://mariamparvez.github.io/wayfinder-case-study/

No build step: open `index.html` in a browser.

- `root.css`: the design system. Every colour, type size, corner and shadow is defined here, and nothing else holds a colour code (except `favicon.svg`, which browsers load on its own)
- `nav.js`, `nav.css`: the nav bar, shared by every page
- `index.html`, `landing.css`, `landing.js`: the landing page
- `finder.html`, `style.css`, `app.js`: the four steps
- `faheen.js`: the Faheen chat widget; its answers in `app.js` come from the page data, not a live AI
- `data.js`: universities and sample courses
- `photos.js`: campus photos, photographers and licences
- `world.js`: map outlines from Natural Earth (public domain)

Universities, map positions and photos are real. Courses, fees, ratings, seats and the student are sample data. No payment, call or email is really made.

The visa, stay and loan photos are from [Unsplash](https://unsplash.com/license). Campus photos are from Wikimedia Commons under the licences listed in `photos.js`. Map zooming uses [D3](https://d3js.org) (ISC licence).
