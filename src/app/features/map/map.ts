import { AfterViewInit, Component, OnDestroy, inject } from '@angular/core';
import { VehicleStore } from '../../core/stores/vehicle-store';
import { VehicleMapComponent } from './vehicle-map';

@Component({
  selector: 'app-map-page',
  imports: [VehicleMapComponent],
  templateUrl: './map.html',
  styleUrl: './map.scss',
})
export class MapPage implements AfterViewInit, OnDestroy {
  private readonly vehicleStore = inject(VehicleStore);
  protected readonly vehicleCount = this.vehicleStore.vehicles;

  ngAfterViewInit(): void {
    this.vehicleStore.startPositionUpdates();
  }

  ngOnDestroy(): void {
    this.vehicleStore.stopPositionUpdates();
  }
}
