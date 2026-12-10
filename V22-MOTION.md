# V22 motion and polish
- Native scrolling, no header scroll event, no continuous review marquee or animated numeric counters.
- Short opacity/transform entrance and hover motion, content visible before hydration, reduced-motion support.
- Existing logo wait indicator, session-only ribbon, admin navigation and database schema retained.
- 120 Hz frame budget is 8.33 ms; this is a target, not a benchmark. Test production build on actual hardware with DevTools Performance and FPS meter. Inspect long tasks, dropped frames, layout shifts and network waterfalls.
- No new dependencies or database migrations.
