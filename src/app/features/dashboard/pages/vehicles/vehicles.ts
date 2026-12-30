import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { Router, RouterLink } from '@angular/router';
import { ErrorState } from '../../../../shared/components/error-state/error-state';
import { LoadingState } from '../../../../shared/components/loading-state/loading-state';
import { Vehicle, VehicleStatus, VEHICLE_STATUS_LABELS } from '../../../../shared/models/vehicle-model';
import { VehicleStore } from '../../../../core/stores/vehicle-store';

@Component({
  selector: 'app-vehicles',
  imports: [
    ErrorState,
    LoadingState,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatTableModule,
    RouterLink,
  ],
  templateUrl: './vehicles.html',
  styleUrl: './vehicles.scss',
})
export class Vehicles implements OnInit {
  private readonly router = inject(Router);
  protected readonly vehicleStore = inject(VehicleStore);
  protected readonly searchQuery = signal('');
  protected readonly statusFilter = signal<VehicleStatus | 'all'>('all');
  protected readonly displayedColumns = ['code', 'plate', 'status', 'battery', 'zone'];
  protected readonly statuses: readonly VehicleStatus[] = [
    'available',
    'on_trip',
    'charging',
    'maintenance',
    'offline',
  ];

  protected readonly filteredVehicles = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const status = this.statusFilter();

    return this.vehicleStore.vehicles().filter((vehicle: Vehicle) => {
      const matchesQuery = !query
        || vehicle.code.toLowerCase().includes(query)
        || vehicle.plate.toLowerCase().includes(query);
      const matchesStatus = status === 'all' || vehicle.status === status;
      return matchesQuery && matchesStatus;
    });
  });

  ngOnInit(): void {
    if (this.vehicleStore.status() === 'idle') {
      this.vehicleStore.loadVehicles();
    }
  }

  protected updateSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  protected updateStatus(status: VehicleStatus | 'all'): void {
    this.statusFilter.set(status);
  }

  protected retry(): void {
    this.vehicleStore.loadVehicles();
  }

  protected statusLabel(status: VehicleStatus): string {
    return VEHICLE_STATUS_LABELS[status];
  }

  protected openVehicleDetails(vehicle: Vehicle): void {
    if (document.getSelection()?.toString().trim()) {
      return;
    }

    void this.router.navigateByUrl(`/dashboard/vehicles/${encodeURIComponent(vehicle.id)}`);
  }
}
