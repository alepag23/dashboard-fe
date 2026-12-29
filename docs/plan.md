# Fleet MVP plan

Follow the sequence below, building on the existing Angular app, auth guard, auth store, and empty dashboard route. Keep the existing authentication behavior unchanged.

## 1. Models, mock service, and vehicle state

- Add vehicle and alert models.
- Add `VehicleService` with in-memory mock data for exactly 20 vehicles: 8 `available`, 6 `on_trip`, 3 `charging`, 2 `maintenance`, and 1 `offline`.
- Return Observables with a small delay. Use `getVehicles(): Observable<Vehicle[]>` and `getVehicle(id: string): Observable<Vehicle | undefined>` signatures, suitable for later `HttpClient` implementations.
- Derive alerts in the service: below 10% is critical; otherwise below 20% is warning. Charging vehicles have no battery alert. Only RT-014 (8%, available) and RT-007 (17%, on_trip) need action.
- Add an NgRx SignalStore for vehicle state, following the existing auth store.
- **Tests:** verify fleet size and status totals, alert thresholds and charging behavior, the two expected vehicles needing action, and critical-first ordering.

## 2. Design tokens

- Establish the fleet colors, surfaces, typography, spacing, borders, and focus styles based on `docs/design/design.html`.
- Use Angular Material theming APIs; use Bootstrap only for grid, flex, and spacing.
- Check current global style imports before changing them.
- **Tests/checks:** build the app and confirm focus indicators and alert meaning are clear without relying on color alone.

## 3. Layout and routes

- Replace the dashboard placeholder with the shared “Fleet” layout and Material sidenav.
- On mobile, use a closed `over` drawer with a menu button; on larger screens, keep it open in `side` mode.
- Place logout at the bottom and connect it to existing auth logic.
- Add protected nested routes for `/dashboard`, `/dashboard/vehicles`, and `/dashboard/vehicles/:id`.
- Use shared loading and error states with a retry button.
- **Tests:** verify protected routes, navigation, responsive drawer behavior, and logout.

## 4. Vehicle list

- Add live search by vehicle code or plate and a status filter.
- Show vehicle code, plate, status, battery, and zone; handle no matches.
- Keep the page usable at 360px without page-level horizontal scrolling.
- **Tests:** verify search, status and combined filters, empty results, loading/error/retry states, and navigation to details.

## 5. Vehicle detail

- Show status, battery, zone, alerts, and updated time. Include relative time and the exact date in a `<time>` element.
- For an unknown ID, show “Vehicle not found” and a link back to the list.
- **Tests:** verify vehicle details, time, alerts, unknown IDs, loading/error/retry states, and 360px layout.

## 6. Overview

- Show total vehicles, counts by status, and the number needing action. Need action includes warning and critical alerts.
- List vehicles with critical alerts first; link each vehicle to its detail page.
- **Tests:** verify counts, alert ordering, links, loading/error/retry states, and 360px layout.

## Out of scope

No SQLite, REST API, API contract, or interceptor work. Keep the mock service replaceable by a later `HttpClient` implementation.
