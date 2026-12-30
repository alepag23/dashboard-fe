import { Component, computed, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { VehicleStore } from '../../../../core/stores/vehicle-store';
import { Vehicle, VehicleStatus } from '../../../../shared/models/vehicle-model';
import { ErrorState } from '../../../../shared/components/error-state/error-state';
import { LoadingState } from '../../../../shared/components/loading-state/loading-state';

@Component({
  selector: 'app-overview',
  imports: [RouterLink, ErrorState, LoadingState],
  templateUrl: './overview.html',
  styleUrl: './overview.scss',
})
export class Overview implements OnInit {
  protected readonly vehicleStore = inject(VehicleStore);
  protected readonly statuses: VehicleStatus[] = [
    'available',
    'on_trip',
    'charging',
    'maintenance',
    'offline',
  ];

  protected readonly statusCounts = computed<Record<VehicleStatus, number>>(() => {
    const counts: Record<VehicleStatus, number> = {
      available: 0,
      on_trip: 0,
      charging: 0,
      maintenance: 0,
      offline: 0,
    };

    for (const vehicle of this.vehicleStore.vehicles()) {
      counts[vehicle.status]++;
    }
    return counts;
  });

  protected readonly vehiclesNeedingAction = computed<Vehicle[]>(() =>
    this.vehicleStore.vehicles()
      .filter(vehicle => vehicle.alert !== null)
      .sort((a, b) => {
        if (a.alert?.severity === 'critical' && b.alert?.severity !== 'critical') return -1;
        if (a.alert?.severity !== 'critical' && b.alert?.severity === 'critical') return 1;
        return a.code.localeCompare(b.code);
      }),
  );

  ngOnInit(): void {
    if (this.vehicleStore.status() === 'idle') {
      this.vehicleStore.loadVehicles();
    }
  }

  protected retry(): void {
    this.vehicleStore.loadVehicles();
  }

  protected statusLabel(status: VehicleStatus): string {
    return {
      available: 'Available',
      on_trip: 'On trip',
      charging: 'Charging',
      maintenance: 'Maintenance',
      offline: 'Offline',
    }[status];
  }
}
