import { inject } from '@angular/core';
import { patchState, signalStore, withHooks, withMethods, withState } from '@ngrx/signals';
import { Subscription } from 'rxjs';
import { VehicleService } from '../services/vehicle-service';
import { Vehicle } from '../../shared/models/vehicle-model';

interface VehicleState {
  vehicles: Vehicle[];
}

export const VehicleStore = signalStore(
  { providedIn: 'root' },
  withState<VehicleState>({ vehicles: [] }),
  withMethods((store, vehicleService = inject(VehicleService)) => {
    let positionUpdates: Subscription | undefined;

    return {
      loadVehicles(): void {
        patchState(store, { vehicles: vehicleService.getVehicles() });
      },
      startPositionUpdates(): void {
        if (positionUpdates) {
          return;
        }

        positionUpdates = vehicleService.positionUpdates(store.vehicles()).subscribe((vehicles) => {
          patchState(store, { vehicles });
        });
      },
      stopPositionUpdates(): void {
        positionUpdates?.unsubscribe();
        positionUpdates = undefined;
      },
    };
  }),
  withHooks({
    onInit(store) {
      store.loadVehicles();
    },
    onDestroy(store) {
      store.stopPositionUpdates();
    },
  }),
);
