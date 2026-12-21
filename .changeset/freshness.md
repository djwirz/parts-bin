---
'@djwirzz/components': minor
---

Add `pb-freshness`: wraps a region that has no stale caption of its own (a history, a result, a last-sync line) and says how old it is. The content keeps its full contrast inside a dashed outline with a caption bar above ("Last known, as of 3 days ago"). Set `state` (`fresh`, `stale`, `reconnecting`, `offline`, `connecting`), or `as-of` with `stale-after` and it turns stale by itself; `age-text` takes the app's own words; `show-age` adds a quiet "As of …" while fresh. No age is "not known", never "0 seconds ago". A change of state is said once through `pb-announcer`. Exports the pure `formatAge`, `effectiveState`, `freshnessCaption` and `announcement`.
