import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';
import { AuthStore } from '../../core/stores/auth-store';

@Component({
  selector: 'app-dashboard',
  imports: [
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatSidenavModule,
    MatToolbarModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly authStore = inject(AuthStore);
  protected readonly isDesktop = toSignal(
    this.breakpointObserver.observe('(min-width: 768px)').pipe(map(({ matches }) => matches)),
    { initialValue: this.breakpointObserver.isMatched('(min-width: 768px)') },
  );
  protected readonly mobileNavOpen = signal(false);
  protected readonly drawerOpened = computed(() => this.isDesktop() || this.mobileNavOpen());
  protected readonly drawerMode = computed(() => this.isDesktop() ? 'side' : 'over');

  protected closeNavigationOnMobile(drawer: MatSidenav): void {
    if (!this.isDesktop()) {
      this.mobileNavOpen.set(false);
      void drawer.close();
    }
  }

  protected toggleNavigation(): void {
    if (!this.isDesktop()) {
      this.mobileNavOpen.update((open) => !open);
    }
  }

  protected logout(): void {
    this.authStore.logout();
  }
}
