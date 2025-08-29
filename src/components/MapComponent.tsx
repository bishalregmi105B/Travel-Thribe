'use client';

import { useEffect, useRef, useState } from 'react';

interface MapComponentProps {
  latitude: number;
  longitude: number;
  zoom?: number;
  height?: string;
  placeName?: string;
  address?: string;
  className?: string;
}

export default function MapComponent({ 
  latitude, 
  longitude, 
  zoom = 15, 
  height = '400px',
  placeName,
  address,
  className = ''
}: MapComponentProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    if (!mapRef.current) return;

    const initializeMap = async () => {
      if (typeof window === 'undefined') return;
      
      try {
        // Dynamically import Leaflet
        const L = (await import('leaflet')).default;
        
        // Add Leaflet CSS if not already present
        if (!document.querySelector('link[href*="leaflet.css"]')) {
          const link = document.createElement('link');
          link.rel = 'stylesheet';
          link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
          link.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
          link.crossOrigin = '';
          document.head.appendChild(link);
        }

        // Fix Leaflet default icon issue
        if (typeof window !== 'undefined') {
          delete (L.Icon.Default.prototype as any)._getIconUrl;
          L.Icon.Default.mergeOptions({
            iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
            iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
          });
        }

        setLeafletLoaded(true);

        // Clean up existing map
        if (mapInstanceRef.current) {
          mapInstanceRef.current.remove();
        }

        // Create map
        const map = L.map(mapRef.current!).setView([latitude, longitude], zoom);

        // Use Wikimedia layer for better POI visibility in preview - matches modal
        L.tileLayer('https://maps.wikimedia.org/osm-intl/{z}/{x}/{y}{r}.png', {
          attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="https://foundation.wikimedia.org/wiki/Maps_Terms_of_Use">Wikimedia maps</a>',
          maxZoom: 19
        }).addTo(map);

        // Add a few nearby place indicators for context
        const nearbyPlaces = [
          { lat: latitude + 0.003, lng: longitude + 0.002, name: 'Restaurant', icon: '🍽️', color: 'bg-red-400' },
          { lat: latitude - 0.002, lng: longitude + 0.003, name: 'Hotel', icon: '🏨', color: 'bg-blue-400' },
          { lat: latitude + 0.001, lng: longitude - 0.003, name: 'Shop', icon: '🛍️', color: 'bg-green-400' }
        ];

        nearbyPlaces.forEach(place => {
          const nearbyIcon = L.divIcon({
            html: `
              <div class="w-4 h-4 ${place.color} rounded-full border border-white shadow-md flex items-center justify-center text-xs">
                ${place.icon}
              </div>
            `,
            className: 'nearby-mini-marker',
            iconSize: [16, 16],
            iconAnchor: [8, 8],
          });
          L.marker([place.lat, place.lng], { icon: nearbyIcon }).addTo(map);
        });

        const customIcon = L.divIcon({
          html: `
            <div class="relative">
              <div class="w-6 h-6 bg-red-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
                <div class="w-2 h-2 bg-white rounded-full"></div>
              </div>
              <div class="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1 w-0 h-0 border-l-2 border-r-2 border-b-4 border-l-transparent border-r-transparent border-b-red-500"></div>
            </div>
          `,
          className: 'custom-marker',
          iconSize: [24, 24],
          iconAnchor: [12, 24],
        });

        const marker = L.marker([latitude, longitude], { icon: customIcon }).addTo(map);
        
        if (placeName || address) {
          const popupContent = `
            <div class="text-center p-2">
              ${placeName ? `<h3 class="font-semibold text-gray-900 mb-1">${placeName}</h3>` : ''}
              ${address ? `<p class="text-sm text-gray-600">${address}</p>` : ''}
            </div>
          `;
          marker.bindPopup(popupContent);
        }

        mapInstanceRef.current = map;
        
        // Small delay to ensure proper rendering
        setTimeout(() => {
          map.invalidateSize();
          setMapLoaded(true);
        }, 100);

      } catch (error) {
        console.error('Failed to load Leaflet:', error);
      }
    };

    const timer = setTimeout(() => {
      initializeMap();
    }, 100);

    return () => {
      clearTimeout(timer);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      setMapLoaded(false);
      setLeafletLoaded(false);
    };
  }, [latitude, longitude, zoom, placeName, address]);

  return (
    <div 
      className={`relative w-full ${className}`}
      style={{ height }}
    >
      <div 
        ref={mapRef}
        className="w-full h-full rounded-lg border shadow-sm"
        style={{ height: '100%' }}
      />
      {!mapLoaded && (
        <div className="absolute inset-0 bg-gray-100 rounded-lg border shadow-sm flex items-center justify-center">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin mx-auto mb-2"></div>
            <p className="text-gray-600 text-sm">Loading map...</p>
          </div>
        </div>
      )}
    </div>
  );
}
