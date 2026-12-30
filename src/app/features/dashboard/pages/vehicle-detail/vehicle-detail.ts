import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { VehicleStore } from '../../../../core/stores/vehicle-store';
import { LoadingState } from '../../../../shared/components/loading-state/loading-state';
import { ErrorState } from '../../../../shared/components/error-state/error-state';
import { Vehicle } from '../../../../shared/models/vehicle-model';

type VehicleLoadStatus = 'idle' | 'loading' | 'loaded' | 'error';

@Component({
  selector: 'app-vehicle-detail',
  imports: [MatButtonModule, MatIconModule, RouterLink, LoadingState, ErrorState],
  templateUrl: './vehicle-detail.html',
  styleUrl: './vehicle-detail.scss',
})
export class VehicleDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly vehicleStore = inject(VehicleStore);
  protected readonly loadStatus = this.vehicleStore.status as () => VehicleLoadStatus;
  protected readonly selectedVehicle = this.vehicleStore.selectedVehicle as () => Vehicle | undefined;
  protected readonly errorMessage = this.vehicleStore.error as () => string | null;
  protected readonly vehicleId = toSignal(
    this.route.paramMap.pipe(map(params => params.get('id') ?? '')),
    { initialValue: '' },
  );

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        map(params => params.get('id') ?? ''),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(id => {
        if (id) {
          this.vehicleStore.loadVehicle(id);
        }
      });
  }

  protected retry(): void {
    this.vehicleStore.loadVehicle(this.vehicleId());
  }

  protected statusLabel(status: Vehicle['status']): string {
    return {
      available: 'Available',
      on_trip: 'On trip',
      charging: 'Charging',
      maintenance: 'Maintenance',
      offline: 'Offline',
    }[status];
  }

  protected relativeTime(updatedAt: string): string {
    const elapsedSeconds = Math.max(0, Math.floor((Date.now() - new Date(updatedAt).getTime()) / 1000));
    if (!Number.isFinite(elapsedSeconds)) {
      return 'Unknown time';
    }
    if (elapsedSeconds < 60) {
      return 'Just now';
    }
    const elapsedMinutes = Math.floor(elapsedSeconds / 60);
    if (elapsedMinutes < 60) {
      return `${elapsedMinutes} minute${elapsedMinutes === 1 ? '' : 's'} ago`;
    }
    const elapsedHours = Math.floor(elapsedMinutes / 60);
    if (elapsedHours < 24) {
      return `${elapsedHours} hour${elapsedHours === 1 ? '' : 's'} ago`;
    }
    const elapsedDays = Math.floor(elapsedHours / 24);
    return `${elapsedDays} day${elapsedDays === 1 ? '' : 's'} ago`;
  }

  protected exactDate(updatedAt: string): string {
    const date = new Date(updatedAt);
    if (Number.isNaN(date.getTime())) {
      return updatedAt;
    }
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'UTC',
    }).format(date);
  }
}
