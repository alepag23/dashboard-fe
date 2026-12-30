import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withHooks, withMethods, withState } from '@ngrx/signals';
import { Subscription } from 'rxjs';
import { VehicleService } from '../services/vehicle-service';
import { Vehicle } from '../../shared/models/vehicle-model';

type VehicleLoadStatus = 'idle' | 'loading' | 'loaded' | 'error';

interface VehicleState {
  vehicles: Vehicle[];
  selectedVehicle: Vehicle | undefined;
  status: VehicleLoadStatus;
  error: string | null;
}

const initialState: VehicleState = {
  vehicles: [],
  selectedVehicle: undefined,
  status: 'idle',
  error: null,
};

export const VehicleStore = signalStore(
  { providedIn: 'root' },
  withState<VehicleState>(initialState),
  withComputed(({ vehicles }) => ({
    vehiclesNeedingAction: computed(() =>
      vehicles()
        .filter((vehicle) => vehicle.alert !== null)
        .sort((a, b) => {
          if (a.alert?.severity === 'critical' && b.alert?.severity !== 'critical') return -1;
          if (a.alert?.severity !== 'critical' && b.alert?.severity === 'critical') return 1;
          return a.code.localeCompare(b.code);
        }),
    ),
  })),
  withMethods((store, vehicleService = inject(VehicleService)) => {
    let positionUpdates: Subscription | undefined;

    return {
      loadVehicles(): void {
        patchState(store, { status: 'loading', error: null });
        vehicleService.getVehicles().subscribe({
          next: (vehicles) => patchState(store, { vehicles, status: 'loaded' }),
          error: () => patchState(store, { status: 'error', error: 'Unable to load vehicles' }),
        });
      },
      loadVehicle(id: string): void {
        patchState(store, { status: 'loading', error: null, selectedVehicle: undefined });
        vehicleService.getVehicle(id).subscribe({
          next: (selectedVehicle) => patchState(store, { selectedVehicle, status: 'loaded' }),
          error: () => patchState(store, { status: 'error', error: 'Unable to load vehicle' }),
        });
      },
      startPositionUpdates(): void {
        if (positionUpdates) {
          return;
        }

        positionUpdates = vehicleService.positionUpdates(() => store.vehicles()).subscribe({
          next: (vehicles) => {
            const selectedVehicle = vehicles.find(({ id }) => id === store.selectedVehicle()?.id);
            patchState(store, { vehicles, ...(selectedVehicle ? { selectedVehicle } : {}) });
          },
          error: () => patchState(store, { status: 'error', error: 'Unable to update vehicle positions' }),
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
