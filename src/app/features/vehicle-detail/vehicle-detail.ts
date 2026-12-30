import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { VehicleStore } from '../../core/stores/vehicle-store';
import { VehicleStatus, VEHICLE_STATUS_LABELS } from '../../shared/models/vehicle-model';

@Component({
  selector: 'app-vehicle-detail',
  imports: [RouterLink],
  templateUrl: './vehicle-detail.html',
  styleUrl: './vehicle-detail.scss',
})
export class VehicleDetail {
  private readonly vehicleStore = inject(VehicleStore);
  private readonly vehicleId = toSignal(
    inject(ActivatedRoute).paramMap.pipe(map((params) => params.get('id') ?? '')),
    { initialValue: '' },
  );
  protected readonly vehicle = computed(() =>
    this.vehicleStore.vehicles().find(({ id }) => id === this.vehicleId()),
  );
  protected statusLabel(status: VehicleStatus): string {
    return VEHICLE_STATUS_LABELS[status];
  }
}
