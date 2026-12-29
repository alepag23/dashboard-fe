import { computed, inject } from '@angular/core';
import { tapResponse } from '@ngrx/operators';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { exhaustMap, pipe, tap } from 'rxjs';
import { Vehicle } from '../../shared/models/vehicle-model';
import { VehicleService } from '../services/vehicle-service';

interface VehicleState {
  vehicles: Vehicle[];
  selectedVehicle: Vehicle | undefined;
  status: 'idle' | 'loading' | 'loaded' | 'error';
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
  withState(initialState),
  withComputed(store => ({
    vehiclesNeedingAction: computed(() =>
      store.vehicles()
        .filter(vehicle => vehicle.alert !== null)
        .sort((a, b) => {
          if (a.alert?.severity === 'critical' && b.alert?.severity !== 'critical') return -1;
          if (a.alert?.severity !== 'critical' && b.alert?.severity === 'critical') return 1;
          return a.code.localeCompare(b.code);
        }),
    ),
  })),
  withMethods((store, vehicleService = inject(VehicleService)) => ({
    loadVehicles: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { status: 'loading', error: null })),
        exhaustMap(() => vehicleService.getVehicles().pipe(
          tapResponse({
            next: vehicles => patchState(store, { vehicles, status: 'loaded', error: null }),
            error: () => patchState(store, { status: 'error', error: 'Unable to load vehicles' }),
          }),
        )),
      ),
    ),
    loadVehicle: rxMethod<string>(
      pipe(
        tap(() => patchState(store, { status: 'loading', error: null })),
        exhaustMap(id => vehicleService.getVehicle(id).pipe(
          tapResponse({
            next: selectedVehicle => patchState(store, { selectedVehicle, status: 'loaded', error: null }),
            error: () => patchState(store, { status: 'error', error: 'Unable to load vehicle' }),
          }),
        )),
      ),
    ),
  })),
);
