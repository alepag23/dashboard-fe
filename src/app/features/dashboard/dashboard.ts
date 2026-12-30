import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatSidenavModule } from '@angular/material/sidenav';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  imports: [MatButtonModule, MatSidenavModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly breakpointObserver = inject(BreakpointObserver);
  protected readonly isDesktop = toSignal(
    this.breakpointObserver.observe('(min-width: 768px)').pipe(map(({ matches }) => matches)),
    { initialValue: this.breakpointObserver.isMatched('(min-width: 768px)') },
  );
  protected readonly mobileNavOpen = signal(false);
  protected readonly sidenavOpened = computed(() => this.isDesktop() || this.mobileNavOpen());
  protected readonly sidenavMode = computed(() => this.isDesktop() ? 'side' : 'over');

  protected closeMobileNav(): void {
    if (!this.isDesktop()) {
      this.mobileNavOpen.set(false);
    }
  }
}
