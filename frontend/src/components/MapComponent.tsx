import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

interface MapComponentProps {
  depotLat: number;
  depotLng: number;
  deliveries: any[];
  routes: any[];
  activeRouteId?: number | null;
  highlightedCoordinates?: { lat: number; lng: number }[] | null;
}

// Recenter Map Helper
const RecenterMap: React.FC<{ center: [number, number] }> = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 13);
  }, [center, map]);
  return null;
};

// Route Colors (Vibrant themes)
const ROUTE_COLORS = [
  '#3b82f6', // Blue
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#06b6d4', // Cyan
  '#f43f5e', // Rose
];

// Helper to create custom Leaflet marker icons using HTML/Tailwind classes
const createHtmlIcon = (emoji: string, bgColorClass: string, badgeNumber?: number) => {
  return L.divIcon({
    html: `
      <div class="relative flex items-center justify-center w-8 h-8 rounded-full shadow-lg ${bgColorClass} text-white transition-all transform hover:scale-110">
        <span class="text-sm">${emoji}</span>
        ${badgeNumber !== undefined ? `
          <span class="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-slate-900 border border-white text-[9px] font-bold text-white">
            ${badgeNumber}
          </span>
        ` : ''}
      </div>
    `,
    className: 'custom-leaflet-icon',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
};

const MapComponent: React.FC<MapComponentProps> = ({
  depotLat,
  depotLng,
  deliveries,
  routes,
  activeRouteId,
  highlightedCoordinates
}) => {
  const center: [number, number] = [depotLat, depotLng];

  // Icons
  const depotIcon = createHtmlIcon('🏢', 'bg-slate-800 border-2 border-white');
  
  const getPriorityIcon = (priority: string) => {
    if (priority === 'High') return createHtmlIcon('📍', 'bg-red-500 border-2 border-white');
    if (priority === 'Medium') return createHtmlIcon('📍', 'bg-yellow-500 border-2 border-white');
    return createHtmlIcon('📍', 'bg-blue-500 border-2 border-white');
  };

  return (
    <div className="h-full w-full relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner">
      <MapContainer center={center} zoom={13} scrollWheelZoom={true}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Recenter handler */}
        <RecenterMap center={center} />

        {/* Depot Marker */}
        <Marker position={center} icon={depotIcon}>
          <Popup>
            <div className="text-xs p-1 font-semibold">
              <span className="font-bold text-slate-800 block text-xs">Central Delivery Depot</span>
              <span className="text-slate-400">Coordinates: {depotLat.toFixed(4)}, {depotLng.toFixed(4)}</span>
            </div>
          </Popup>
        </Marker>

        {/* Pending Delivery Locations (only if not assigned to active solved routes) */}
        {deliveries
          .filter(d => d.status === 'Pending')
          .map((delivery) => (
            <Marker 
              key={delivery.id} 
              position={[delivery.latitude, delivery.longitude]} 
              icon={getPriorityIcon(delivery.priority)}
            >
              <Popup>
                <div className="text-xs p-1 space-y-1 font-semibold">
                  <h4 className="font-bold text-slate-800">{delivery.customer_name}</h4>
                  <p className="text-slate-500">{delivery.address}</p>
                  <div className="flex gap-2">
                    <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 text-[9px] font-bold">Priority: {delivery.priority}</span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[9px] font-bold">Status: {delivery.status}</span>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))
        }

        {/* Render Solved Routes Polylines and stops */}
        {routes.map((route, routeIdx) => {
          const color = ROUTE_COLORS[routeIdx % ROUTE_COLORS.length];
          const isHighlighted = activeRouteId === null || activeRouteId === undefined || activeRouteId === route.id;
          const opacity = isHighlighted ? 0.85 : 0.15;
          const weight = isHighlighted ? 5 : 2;

          // Convert route path coordinates
          const pathPositions = route.route_path.map((pt: any) => [pt.lat, pt.lng]);

          return (
            <React.Fragment key={route.id || routeIdx}>
              {/* Route Line */}
              {pathPositions.length > 0 && (
                <Polyline 
                  positions={pathPositions} 
                  color={color} 
                  opacity={opacity} 
                  weight={weight} 
                />
              )}

              {/* Stop Markers along this route */}
              {isHighlighted && route.stops.map((stop: any, stopIdx: number) => {
                const stopIcon = createHtmlIcon('📦', 'bg-brand-600 border-2 border-white', stopIdx + 1);
                return (
                  <Marker
                    key={`stop-${stop.id}`}
                    position={[stop.latitude, stop.longitude]}
                    icon={stopIcon}
                  >
                    <Popup>
                      <div className="text-xs p-1 space-y-1 font-semibold">
                        <span className="font-bold text-slate-900 block">Stop #{stopIdx + 1} - {stop.customer_name}</span>
                        <p className="text-slate-500">{stop.address}</p>
                        <div className="flex gap-1.5">
                          <span className="bg-brand-100 text-brand-700 px-1.5 py-0.5 rounded text-[9px] font-bold">Vehicle: {route.vehicle_number}</span>
                          <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded text-[9px] font-bold">Window: {stop.delivery_window}</span>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </React.Fragment>
          );
        })}

        {/* Highlighted coordinates path for live simulation */}
        {highlightedCoordinates && highlightedCoordinates.length > 0 && (
          <Polyline 
            positions={highlightedCoordinates.map(pt => [pt.lat, pt.lng])} 
            color="#ef4444" 
            dashArray="10, 10" 
            opacity={0.9} 
            weight={4} 
          />
        )}
      </MapContainer>
    </div>
  );
};

export default MapComponent;
