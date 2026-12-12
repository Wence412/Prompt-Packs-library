# Inside the Prompt

Serve the static site with `python3 -m http.server 8080 --directory site`. After editing the prompt sources run `python3 scripts/sync_site.py` and commit the refreshed static files together. The three root catalogs are copied byte for byte for Pages. The other two catalogs already live in site/data. Platform chips are suggestions, not compatibility certifications.

## Local review

Chromium at 390 × 844 and 1440 × 900. All 11 routes fit both widths with no console errors. The screenshot names include the viewport width. “open” shows the exploded stack and “cards” shows a search for product. Clipboard text matched the first result at each size. Keyboard checks covered skip focus, theme toggle and full prompt disclosure. Automated contrast checks covered dark and light themes. Reduced motion exposed all labels with no running animations.

Lighthouse mobile on localhost scored 100 performance and 100 accessibility, CLS 0 for both home and library. These are lab measurements. Real user performance, assistive technology coverage, full WCAG conformance and first-time visitor comprehension remain untested.
