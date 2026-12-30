import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard-home',
  imports: [RouterLink],
  template: `
    <section class="dashboard-home">
      <h1>Fleet overview</h1>
      <p>View fleet positions and check vehicle status on the map.</p>
      <a routerLink="/dashboard/map">Open fleet map</a>
    </section>
  `,
  styles: `
    .dashboard-home {
      max-width: 48rem;
    }

    h1 {
      margin: 0 0 0.75rem;
      font-size: clamp(1.75rem, 5vw, 2.5rem);
    }

    a {
      display: inline-flex;
      min-height: 44px;
      align-items: center;
      color: var(--mat-sys-primary);
    }
  `,
})
export class DashboardHome {}
