# Project instructions

- Angular 22 with standalone components, signals and SCSS. Use pnpm, never npm or npx.
- Angular Material and Bootstrap are already installed. Do not add other UI libraries.
- Use Angular Material for interactive components (sidenav, table, form fields, select, buttons, progress).
- Use Bootstrap only for grid, flex and spacing utilities. Do not use Bootstrap components or Bootstrap JavaScript.
- Customize Material through its theming APIs, not by overriding internal CSS classes.
- Before changing global styles, check how Material and Bootstrap are currently imported.
- Follow docs/analysis.md and docs/design/design.html. Code and UI text are in English.
- After changes, run build and tests.
- Mobile first: write base styles for small screens and add `min-width` media queries only. Use Bootstrap's mobile-first grid (`col-12 col-md-6`).
- On mobile the sidenav is a closed drawer (`mode="over"`) with a menu button; on larger screens it stays open (`mode="side"`).
- Touch targets are at least 44px. Check every page at 360px width.

## Code documentation
- Add a `/** ... */` comment above methods that are necessarily long or have non-obvious logic (business rules, complex filtering, async flows).
- The comment explains what the method does and why it exists; do not repeat the code line by line.
- Do not comment self-explanatory methods.
- Prefer splitting a long method into smaller ones when that improves readability.
- Write comments in English and update them when the code changes.
