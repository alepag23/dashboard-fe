# MVP implementation plan

## Scope
Build the authenticated fleet dashboard described in [analysis.md](./analysis.md), including the vehicle map at `/dashboard/map`. The map uses Leaflet and OpenStreetMap tiles, displays simulated city positions, and does not depend on live vehicle telemetry.

## Work order
1. Define vehicle models, mock data, and service rules, including coordinates for one city.
2. Set up shared layout and lazy-loaded dashboard routes.
3. Implement vehicle list and detail pages.
4. Implement the overview and its status/alert summaries.
5. Add a vehicle SignalStore and a 3-second simulated position feed for on-trip vehicles.
6. Add the lazy-loaded map page, sidenav link, marker details, and Leaflet lifecycle cleanup.
7. Test vehicle rules, simulation/store behavior, and map interactions; verify mobile layout, build, and test suite.

## Map acceptance
- One marker represents each vehicle. Its status is recognizable without relying on color.
- Selecting a marker shows its code, status, battery, and a link to the vehicle detail page.
- Position changes update existing markers; they do not recreate the map.
- Position updates are stopped and the Leaflet map is destroyed when leaving the route.
- OpenStreetMap attribution remains visible, and the page has no page-level scrolling at 360px.
