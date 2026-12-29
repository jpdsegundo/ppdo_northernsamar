# Development Plans data (plans.json)

Edit `plans.json` to add, update or retire a plan. Top-level keys: `sectors`, `priorities`, `upcoming`, `plans`. Whether a plan is upcoming, in effect or completed is worked out from the current year, so nothing needs changing in January.

Fields of each entry in `plans`:

```
id         unique slug; also the cover file name (public/img/plans/<id>.webp)
pdf        the plan's Google Drive file link (shared as "Anyone with the link"); used by the Download button
short      acronym shown on tiles and badges
sector     collection used by the library filter (see sectors)
start/end  plan period (years); single-year plans use the same year
pages/mb   from the source PDF
cover      false = no cover image; a typographic cover is drawn instead
align      alignment to the four landing-page priorities:
           2 = primary, 1 = supporting (indicative, for PPDO validation)
           order: [Healthy & Resilient Communities, Climate-Smart Development,
                   Inclusive & Secure Livelihoods, Connected & Participatory Governance]
```

Run `npm test` after editing: it checks that every plan has a cover, a Drive file and four priorities.
