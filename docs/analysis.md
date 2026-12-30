# Robotaxi fleet management: MVP analysis

## Goal
Let an operator see within seconds which vehicles need action.

## Current state
- Done: login, registration (with backend), empty `/dashboard` route.
- Fleet data is mocked. The existing authentication contract does not change.

## Users
A single role in the MVP: authenticated **operator**. Admin role and permissions come later.

## Features and acceptance criteria
| Page | Route | Accepted when |
|---|---|---|
| Overview | `/dashboard` | shows counts by status and vehicles with alerts; each vehicle opens its detail page |
| Vehicles | `/dashboard/vehicles` | searches by code or plate and filters by status; handles an empty list |
| Detail | `/dashboard/vehicles/:id` | shows status, battery, zone, last update and alerts; handles an unknown id |

All routes are protected by the existing guard, inside a shared layout. Every page has loading and error states.

## Vehicle statuses
`available`, `on_trip`, `charging`, `maintenance`, `offline`.

## Data model
```ts
type VehicleStatus = 'available' | 'on_trip' | 'charging' | 'maintenance' | 'offline';

interface Vehicle {
  id: string;
  code: string;        // e.g. RT-014
  plate: string;
  status: VehicleStatus;
  battery: number;     // 0-100
  zone: string;
  updatedAt: string;   // ISO 8601
  alerts: Alert[];
}

interface Alert {
  id: string;
  severity: 'warning' | 'critical';
  message: string;
  createdAt: string;
}
```

## Rules
- Battery below 20% and vehicle not charging: alert.
- Battery below 10% and vehicle not charging: `critical`; otherwise a battery below 20% is `warning`.
- Alerts are derived by `VehicleService`, not stored in the mock vehicle data. Charging vehicles have no battery alert.
- The mock contains exactly 20 vehicles: 8 `available`, 6 `on_trip`, 3 `charging`, 2 `maintenance`, and 1 `offline`.
- Only RT-014 (8%, `available`) and RT-007 (17%, `on_trip`) need action.
- “Need action” counts vehicles with warning or critical alerts.
- Vehicles with critical alerts are listed first.

## Technical constraints
- Angular 22, SCSS, pnpm, standalone components and signals.
- `VehicleService` uses in-memory mock data and returns Observables with a small delay. Keep method signatures suitable for a later `HttpClient` implementation.
- Use NgRx SignalStore for vehicle state, following the existing auth store.
- UI usable by keyboard; status is not conveyed by color alone.
- Tests for rules, filters and service.
- Code and UI text are in English.

- Angular Material for components; Bootstrap only for grid and spacing utilities.
- Navigation is a left sidebar, shown as a top bar or drawer on small screens.

- Mobile first: base styles target small screens, enhanced with `min-width` breakpoints.
- Acceptance: every page works at 360px width without page-level horizontal scrolling.
- Updated time shows relative text and the exact date in a `<time>` element.
- Unknown vehicle IDs show “Vehicle not found” and a link to the vehicle list.
- Fleet pages share loading and error states; errors include a retry button.
- App name is “Fleet”; logout sits at the bottom of the sidenav and uses existing auth logic.
- Vehicle search filters while typing.

## Out of MVP scope
Real-time map, trips, remote driving, real telemetry, notifications, payments.

## Work order
1. Models, mock service and vehicle SignalStore
2. Design tokens
3. Layout and routes
4. Vehicle list
5. Vehicle detail
6. Overview
