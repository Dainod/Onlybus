import { CircleMarker, MapContainer, TileLayer, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Colors } from '@shared/colors';
import { DEFAULT_MAP_CENTER } from '@/constants/config';
import type { Bus } from '@/types';
import { formatRelative } from '@/utils/format';
import './fleet.css';

type FleetMapProps = {
  buses: Bus[];
  selectedId?: number | null;
  onSelect?: (bus: Bus) => void;
  // Desactivar en páginas con scroll para que la rueda no quede atrapada en el mapa
  scrollWheelZoom?: boolean;
};

const withLocation = (buses: Bus[]) => buses.filter((b) => b.bus_current_location);

export default function FleetMap({ buses, selectedId, onSelect, scrollWheelZoom = true }: FleetMapProps) {
  const located = withLocation(buses);
  const first = located[0]?.bus_current_location;
  const center: [number, number] = first ? [Number(first.latitude), Number(first.longitude)] : DEFAULT_MAP_CENTER;

  return (
    <div className="fleet-map">
      <MapContainer center={center} zoom={13} scrollWheelZoom={scrollWheelZoom} className="fleet-map__canvas">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {located.map((bus) => {
          const loc = bus.bus_current_location!;
          const color = bus.is_online ? Colors.success : Colors.textSecondary;
          const selected = bus.id === selectedId;
          return (
            <CircleMarker
              key={bus.id}
              center={[Number(loc.latitude), Number(loc.longitude)]}
              radius={selected ? 11 : 8}
              pathOptions={{
                color: selected ? Colors.primary : Colors.surface,
                weight: selected ? 4 : 2,
                fillColor: color,
                fillOpacity: 0.95,
              }}
              eventHandlers={{ click: () => onSelect?.(bus) }}
            >
              <Tooltip direction="top" offset={[0, -8]}>
                <strong>{bus.plate}</strong>
                <br />
                {Number(loc.speed ?? 0).toFixed(0)} km/h · {formatRelative(loc.updated_at)}
              </Tooltip>
            </CircleMarker>
          );
        })}
      </MapContainer>
      {!located.length && <div className="fleet-map__empty">Ningún bus ha reportado ubicación todavía.</div>}
    </div>
  );
}
