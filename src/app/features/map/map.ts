import { AfterViewInit, Component, ElementRef, OnDestroy, effect, inject, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import * as L from 'leaflet';
import { VehicleStore } from '../../core/stores/vehicle-store';
import { Vehicle, VehicleStatus, VEHICLE_STATUS_LABELS } from '../../shared/models/vehicle-model';

const MILAN_CENTER: L.LatLngExpression = [45.4642, 9.19];
const OPEN_STREET_MAP_TILES = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const OPEN_STREET_MAP_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors';
const STATUS_MARKERS: Record<VehicleStatus, { colorClass: string; badge: string }> = {
  available: { colorClass: 'available', badge: 'A' },
  on_trip: { colorClass: 'on-trip', badge: 'T' },
  charging: { colorClass: 'charging', badge: 'C' },
  maintenance: { colorClass: 'maintenance', badge: 'M' },
  offline: { colorClass: 'offline', badge: 'O' },
};
const VEHICLE_MARKER_CAR = `
  <svg class="vehicle-map-marker__car" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 11 6.7 6.8A2 2 0 0 1 8.6 5.5h6.8a2 2 0 0 1 1.9 1.3L19 11v7.5h-2v-2H7v2H5V11Zm2.1-1h9.8l-1.1-2.7H8.2L7.1 10Zm.9 4.5a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Zm8 0a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z" fill="currentColor"/>
  </svg>`;

@Component({
  selector: 'app-map-page',
  templateUrl: './map.html',
  styleUrl: './map.scss',
})
export class MapPage implements AfterViewInit, OnDestroy {
  private readonly vehicleStore = inject(VehicleStore);
  private readonly router = inject(Router);
  private readonly mapElement = viewChild.required<ElementRef<HTMLDivElement>>('map');
  private readonly markers = new Map<string, L.Marker>();
  private readonly markerStatuses = new Map<string, VehicleStatus>();
  private map?: L.Map;
  protected readonly vehicleCount = this.vehicleStore.vehicles;
  private readonly vehicleEffect = effect(() => {
    const vehicles = this.vehicleStore.vehicles();
    if (this.map) {
      this.syncMarkers(vehicles);
    }
  });

  ngAfterViewInit(): void {
    this.map = L.map(this.mapElement().nativeElement, {
      attributionControl: true,
      zoomControl: false,
    }).setView(MILAN_CENTER, 13);
    L.control.zoom({ position: 'bottomright' }).addTo(this.map);
    L.tileLayer(OPEN_STREET_MAP_TILES, {
      maxZoom: 19,
      attribution: OPEN_STREET_MAP_ATTRIBUTION,
    }).addTo(this.map);
    this.syncMarkers(this.vehicleStore.vehicles());
    this.vehicleStore.startPositionUpdates();
  }

  ngOnDestroy(): void {
    this.vehicleEffect.destroy();
    this.vehicleStore.stopPositionUpdates();
    this.map?.remove();
    this.map = undefined;
    this.markers.clear();
    this.markerStatuses.clear();
  }

  /** Keeps one Leaflet marker per current vehicle and mutates existing marker positions in place. */
  private syncMarkers(vehicles: readonly Vehicle[]): void {
    if (!this.map) {
      return;
    }

    const currentIds = new Set(vehicles.map(({ id }) => id));
    for (const [id, marker] of this.markers) {
      if (!currentIds.has(id)) {
        marker.remove();
        this.markers.delete(id);
        this.markerStatuses.delete(id);
      }
    }

    for (const vehicle of vehicles) {
      const position: L.LatLngExpression = [vehicle.latitude, vehicle.longitude];
      const existingMarker = this.markers.get(vehicle.id);

      if (existingMarker) {
        existingMarker.setLatLng(position);
        if (this.markerStatuses.get(vehicle.id) !== vehicle.status) {
          existingMarker.setIcon(this.createVehicleIcon(vehicle.status));
          this.markerStatuses.set(vehicle.id, vehicle.status);
        }
        existingMarker.setPopupContent(this.createPopupContent(vehicle));
        this.setMarkerAccessibleName(existingMarker, vehicle);
        continue;
      }

      const marker = L.marker(position, {
        icon: this.createVehicleIcon(vehicle.status),
        title: `${vehicle.code}, ${VEHICLE_STATUS_LABELS[vehicle.status]}`,
        keyboard: true,
      }).addTo(this.map);
      marker.bindPopup(this.createPopupContent(vehicle));
      this.setMarkerAccessibleName(marker, vehicle);
      this.markers.set(vehicle.id, marker);
      this.markerStatuses.set(vehicle.id, vehicle.status);
    }
  }

  private createVehicleIcon(status: VehicleStatus): L.DivIcon {
    const { colorClass, badge } = STATUS_MARKERS[status];
    return L.divIcon({
      className: 'vehicle-map-marker',
      html: `
        <span class="vehicle-map-marker__pin vehicle-map-marker__pin--${colorClass}">
          ${VEHICLE_MARKER_CAR}
          <span class="vehicle-map-marker__badge" aria-hidden="true">${badge}</span>
        </span>`,
      iconSize: [48, 48],
      iconAnchor: [24, 44],
      popupAnchor: [0, -42],
    });
  }

  private setMarkerAccessibleName(marker: L.Marker, vehicle: Vehicle): void {
    const name = `${vehicle.code}, ${VEHICLE_STATUS_LABELS[vehicle.status]}`;
    marker.getElement()?.setAttribute('aria-label', name);
    marker.getElement()?.setAttribute('title', name);
  }

  private createPopupContent(vehicle: Vehicle): HTMLElement {
    const content = document.createElement('section');
    content.className = 'vehicle-map-popup';

    const title = document.createElement('strong');
    title.textContent = vehicle.code;
    content.append(title);

    const status = document.createElement('p');
    status.textContent = `Status: ${VEHICLE_STATUS_LABELS[vehicle.status]}`;
    content.append(status);

    const battery = document.createElement('p');
    battery.textContent = `Battery: ${vehicle.battery}%`;
    content.append(battery);

    const detailLink = document.createElement('a');
    const detailPath = `/dashboard/vehicles/${encodeURIComponent(vehicle.id)}`;
    detailLink.href = detailPath;
    detailLink.textContent = 'View vehicle details';
    detailLink.addEventListener('click', (event) => {
      event.preventDefault();
      void this.router.navigateByUrl(detailPath);
    });
    content.append(detailLink);

    return content;
  }
}
