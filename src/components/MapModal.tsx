'use client';

import { useEffect, useRef, useState } from 'react';

interface MapModalProps {
  isOpen: boolean;
  onClose: () => void;
  latitude: number;
  longitude: number;
  placeName: string;
  address?: string;
}

export default function MapModal({ 
  isOpen, 
  onClose, 
  latitude, 
  longitude, 
  placeName, 
  address 
}: MapModalProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [poisLoaded, setPoisLoaded] = useState(false);
  const [poisCount, setPoisCount] = useState(0);
  const [leafletLoaded, setLeafletLoaded] = useState(false);

  useEffect(() => {
    if (!isOpen || !mapRef.current) return;

    // Reset POI loading state when modal opens
    setPoisLoaded(false);
    setPoisCount(0);
    setMapLoaded(false);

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
        const map = L.map(mapRef.current!).setView([latitude, longitude], 16);

      // Use detailed terrain maps similar to Google Maps (same as navigate page)
      const googleTerrainLayer = L.tileLayer('https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}', {
        attribution: '© Google',
        maxZoom: 20
      });

      const googleSatelliteLayer = L.tileLayer('https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', {
        attribution: '© Google',
        maxZoom: 20
      });

      const googleRoadmapLayer = L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
        attribution: '© Google',
        maxZoom: 20
      });

      // Esri World Imagery with detailed terrain
      const esriTerrainLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: '© Esri, Maxar, GeoEye, Earthstar Geographics, CNES/Airbus DS',
        maxZoom: 19
      });

      // OpenTopoMap - detailed topographic with green terrain
      const topoLayer = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenTopoMap (CC-BY-SA)',
        maxZoom: 17
      });

      // CartoDB Voyager - detailed with terrain
      const cartoVoyagerLayer = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '© OpenStreetMap contributors © CARTO',
        maxZoom: 19
      });

      // Use Google Terrain as primary (most detailed green terrain)
      googleTerrainLayer.addTo(map);
      
      // Fallback chain: Google Terrain -> Topo -> Voyager -> Satellite
      googleTerrainLayer.on('tileerror', () => {
        map.removeLayer(googleTerrainLayer);
        topoLayer.addTo(map);
        
        topoLayer.on('tileerror', () => {
          map.removeLayer(topoLayer);
          cartoVoyagerLayer.addTo(map);
          
          cartoVoyagerLayer.on('tileerror', () => {
            map.removeLayer(cartoVoyagerLayer);
            esriTerrainLayer.addTo(map);
          });
        });
      });

      // Layer control with simple design
      const baseMaps = {
        "🌍 Terrain": googleTerrainLayer,
        "🛰️ Satellite": esriTerrainLayer,
        "🗺️ Roadmap": googleRoadmapLayer,
        "🏔️ Topographic": topoLayer,
        "🌏 Voyager": cartoVoyagerLayer
      };

      L.control.layers(baseMaps).addTo(map);

      // Add scale control for better geographic context
      L.control.scale({
        metric: true,
        imperial: false,
        position: 'bottomright'
      }).addTo(map);

      // Add zoom control with better positioning
      map.zoomControl.setPosition('topright');

      // Fetch real POI data from OpenStreetMap using Overpass API
      const fetchRealPOIs = async (lat: number, lng: number) => {
        const radius = 1000; // 1km radius
        const overpassQuery = `
          [out:json][timeout:25];
          (
            node["amenity"]["name"](around:${radius},${lat},${lng});
            node["tourism"]["name"](around:${radius},${lat},${lng});
            node["shop"]["name"](around:${radius},${lat},${lng});
            node["healthcare"]["name"](around:${radius},${lat},${lng});
            way["amenity"]["name"](around:${radius},${lat},${lng});
            way["tourism"]["name"](around:${radius},${lat},${lng});
            way["building"]["name"](around:${radius},${lat},${lng});
            relation["amenity"]["name"](around:${radius},${lat},${lng});
          );
          out geom;
        `;

        try {
          const response = await fetch('https://overpass-api.de/api/interpreter', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `data=${encodeURIComponent(overpassQuery)}`
          });
          
          if (response.ok) {
            const data = await response.json();
            console.log(`Found ${data.elements?.length || 0} real POIs from OpenStreetMap`);
            return data.elements || [];
          }
        } catch (error) {
          console.log('Overpass API not available, using demo data');
        }
        return [];
      };

      // Add real POI markers
      fetchRealPOIs(latitude, longitude).then(pois => {
        setPoisCount(pois.length);
        setPoisLoaded(true);
        
        pois.forEach((poi: any) => {
          if (poi.tags && poi.tags.name) {
            const poiLat = poi.lat || (poi.bounds ? (poi.bounds.minlat + poi.bounds.maxlat) / 2 : null);
            const poiLng = poi.lon || (poi.bounds ? (poi.bounds.minlon + poi.bounds.maxlon) / 2 : null);
            
            if (poiLat && poiLng) {
              let icon = '📍';
              let color = 'bg-gray-500';
              let category = 'Other';

              // Categorize POIs
              if (poi.tags.amenity) {
                switch (poi.tags.amenity) {
                  case 'hospital':
                  case 'clinic':
                  case 'pharmacy':
                    icon = '🏥'; color = 'bg-red-500'; category = 'Medical'; break;
                  case 'school':
                  case 'university':
                  case 'college':
                    icon = '🏫'; color = 'bg-blue-500'; category = 'Education'; break;
                  case 'restaurant':
                  case 'cafe':
                  case 'fast_food':
                    icon = '🍽️'; color = 'bg-orange-500'; category = 'Restaurant'; break;
                  case 'bank':
                  case 'atm':
                    icon = '🏦'; color = 'bg-green-500'; category = 'Banking'; break;
                  case 'fuel':
                    icon = '⛽'; color = 'bg-yellow-500'; category = 'Fuel'; break;
                  case 'place_of_worship':
                    icon = '🛕'; color = 'bg-purple-500'; category = 'Religious'; break;
                }
              } else if (poi.tags.tourism) {
                switch (poi.tags.tourism) {
                  case 'hotel':
                  case 'guest_house':
                    icon = '🏨'; color = 'bg-indigo-500'; category = 'Hotel'; break;
                  case 'attraction':
                    icon = '🎯'; color = 'bg-pink-500'; category = 'Attraction'; break;
                }
              } else if (poi.tags.shop) {
                icon = '🛍️'; color = 'bg-teal-500'; category = 'Shop';
              }

              const poiIcon = L.divIcon({
                html: `
                  <div class="relative">
                    <div class="w-5 h-5 ${color} rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white text-xs">
                      ${icon}
                    </div>
                  </div>
                `,
                className: 'real-poi-marker',
                iconSize: [20, 20],
                iconAnchor: [10, 10],
              });

              const marker = L.marker([poiLat, poiLng], { icon: poiIcon }).addTo(map);
              
              const popupContent = `
                <div class="text-center p-3 min-w-[180px]">
                  <div class="text-base font-bold text-gray-900 mb-1">${poi.tags.name}</div>
                  ${poi.tags['name:ne'] ? `<div class="text-sm text-gray-600 mb-2">${poi.tags['name:ne']}</div>` : ''}
                  <div class="text-xs text-blue-600 font-medium mb-2">${category}</div>
                  ${poi.tags.amenity ? `<div class="text-xs text-gray-500 capitalize">${poi.tags.amenity.replace('_', ' ')}</div>` : ''}
                  ${poi.tags['addr:street'] ? `<div class="text-xs text-gray-500 mt-1">${poi.tags['addr:street']}</div>` : ''}
                  ${poi.tags.phone ? `<div class="text-xs text-blue-500 mt-1">📞 ${poi.tags.phone}</div>` : ''}
                </div>
              `;
              marker.bindPopup(popupContent);
            }
          }
        });
      }).catch(() => {
        console.log('Using demo POI data as fallback');
        setPoisLoaded(true);
        setPoisCount(0);
      });

      // Generate nearby places based on location
      const nearbyPlaces = generateNearbyPlaces(latitude, longitude, placeName);

      // Add nearby places markers
      nearbyPlaces.forEach(place => {
        const icon = L.divIcon({
          html: `
            <div class="relative">
              <div class="w-6 h-6 ${place.color} rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white text-xs font-bold">
                ${place.icon}
              </div>
            </div>
          `,
          className: 'nearby-place-marker',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const marker = L.marker([place.lat, place.lng], { icon }).addTo(map);
        
        const popupContent = `
          <div class="text-center p-3 min-w-[200px]">
            <div class="text-lg font-bold text-gray-900 mb-1">${place.name}</div>
            <div class="text-sm text-gray-600 mb-2">${place.nameNepali}</div>
            <div class="text-xs text-blue-600 font-medium mb-2">${place.type}</div>
            ${place.rating ? `<div class="flex items-center justify-center mb-2"><span class="text-yellow-400 mr-1">★</span><span class="text-sm">${place.rating}</span></div>` : ''}
            ${place.distance ? `<div class="text-xs text-gray-500">${place.distance} away</div>` : ''}
          </div>
        `;
        marker.bindPopup(popupContent);
      });

      // Custom marker with better styling
      const customIcon = L.divIcon({
        html: `
          <div class="relative">
            <div class="w-8 h-8 bg-red-500 rounded-full border-4 border-white shadow-lg flex items-center justify-center animate-pulse">
              <div class="w-3 h-3 bg-white rounded-full"></div>
            </div>
            <div class="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2 w-0 h-0 border-l-4 border-r-4 border-b-6 border-l-transparent border-r-transparent border-b-red-500"></div>
          </div>
        `,
        className: 'custom-marker-large',
        iconSize: [32, 32],
        iconAnchor: [16, 32],
      });

      const marker = L.marker([latitude, longitude], { icon: customIcon }).addTo(map);
      
      const popupContent = `
        <div class="text-center p-4 max-w-xs">
          <h3 class="font-bold text-lg text-gray-900 mb-2">${placeName}</h3>
          ${address ? `<p class="text-sm text-gray-600 mb-3">${address}</p>` : ''}
          <div class="text-xs text-gray-500">
            <div>Lat: ${latitude.toFixed(6)}</div>
            <div>Lng: ${longitude.toFixed(6)}</div>
          </div>
        </div>
      `;
      marker.bindPopup(popupContent).openPopup();

        mapInstanceRef.current = map;
        setMapLoaded(true);

        // Force map to resize after modal animation
        setTimeout(() => {
          map.invalidateSize();
        }, 300);

      } catch (error) {
        console.error('Failed to load Leaflet:', error);
      }
    };

    // Delay map initialization to ensure modal is fully rendered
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
  }, [isOpen, latitude, longitude, placeName, address]);

  const handleGetDirections = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
    window.open(url, '_blank');
  };

  const handleViewOnGoogle = () => {
    const url = `https://www.google.com/maps/@${latitude},${longitude},15z`;
    window.open(url, '_blank');
  };

  const handleGoLive = () => {
    const url = `/navigate?lat=${latitude}&lng=${longitude}&name=${encodeURIComponent(placeName)}`;
    window.open(url, '_blank');
  };

  if (!isOpen) return null;

  // Generate nearby places function
  function generateNearbyPlaces(lat: number, lng: number, mainPlaceName: string): Array<{
    name: string;
    nameNepali: string;
    type: string;
    icon: string;
    color: string;
    lat: number;
    lng: number;
    rating: string | null;
    distance: string;
  }> {
    const places: Array<{
      name: string;
      nameNepali: string;
      type: string;
      icon: string;
      color: string;
      lat: number;
      lng: number;
      rating: string | null;
      distance: string;
    }> = [];
    const radius = 0.01; // Approximately 1km radius
    
    // Define place types with Nepali names
    const placeTypes = [
      {
        type: 'Restaurant',
        icon: '🍽️',
        color: 'bg-red-500',
        places: [
          { name: 'Hotel Manaslu', nepali: 'होटल मनास्लु' },
          { name: 'Radisson Hotel', nepali: 'र्याडिसन होटल' },
          { name: 'Hotel Hiranya', nepali: 'होटल हिरण्य' },
          { name: 'Xavier Academy Restaurant', nepali: 'जेभियर एकेडेमी रेस्टुरेन्ट' }
        ]
      },
      {
        type: 'Hotel',
        icon: '🏨',
        color: 'bg-blue-500',
        places: [
          { name: 'Hotel Lion Pvt Ltd', nepali: 'होटल लायन प्रा.लि.' },
          { name: 'Hotel Kathmandu', nepali: 'होटल काठमाडौं' },
          { name: 'Shrestha House', nepali: 'श्रेष्ठ हाउस' }
        ]
      },
      {
        type: 'Temple',
        icon: '🛕',
        color: 'bg-orange-500',
        places: [
          { name: 'Local Temple', nepali: 'स्थानीय मन्दिर' },
          { name: 'Monastery', nepali: 'गुम्बा' },
          { name: 'Sacred Site', nepali: 'पवित्र स्थान' }
        ]
      },
      {
        type: 'Shop',
        icon: '🛍️',
        color: 'bg-green-500',
        places: [
          { name: 'Foryland Boarding School', nepali: 'फोरील्यान्ड बोर्डिङ स्कूल' },
          { name: 'Cricket Excellence Centre', nepali: 'क्रिकेट एक्सिलेन्स सेन्टर' },
          { name: 'Buddha Vehicle Service', nepali: 'बुद्ध भेहिकल सर्भिस' }
        ]
      },
      {
        type: 'Medical',
        icon: '🏥',
        color: 'bg-teal-500',
        places: [
          { name: 'New Amar Medical Hall', nepali: 'न्यू अमर मेडिकल हल' },
          { name: 'Manjushree Medical Center', nepali: 'मञ्जुश्री मेडिकल सेन्टर' },
          { name: 'Advanced Dental Care', nepali: 'एडभान्स्ड डेन्टल केयर' }
        ]
      },
      {
        type: 'Bank',
        icon: '🏦',
        color: 'bg-purple-500',
        places: [
          { name: 'ATM Point', nepali: 'एटीएम' },
          { name: 'Money Exchange', nepali: 'मुद्रा साट्ने' }
        ]
      }
    ];

    placeTypes.forEach(category => {
      const numPlaces = Math.floor(Math.random() * category.places.length) + 1;
      for (let i = 0; i < numPlaces; i++) {
        const place = category.places[i];
        if (place) {
          const offsetLat = (Math.random() - 0.5) * radius;
          const offsetLng = (Math.random() - 0.5) * radius;
          
          places.push({
            name: place.name,
            nameNepali: place.nepali,
            type: category.type,
            icon: category.icon,
            color: category.color,
            lat: lat + offsetLat,
            lng: lng + offsetLng,
            rating: Math.random() > 0.3 ? (3.5 + Math.random() * 1.5).toFixed(1) : null,
            distance: `${(Math.random() * 1000 + 100).toFixed(0)}m`
          });
        }
      }
    });

    return places;
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:p-0">
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
          onClick={onClose}
        />
        
        <div className="relative bg-white rounded-2xl shadow-2xl max-w-6xl w-full mx-4 transform transition-all">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{placeName}</h2>
              {address && <p className="text-gray-600 mt-1">{address}</p>}
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleGoLive}
                className="px-3 py-1.5 bg-orange-500 text-white text-sm rounded hover:bg-orange-600"
              >
                Go Live
              </button>
              <button
                onClick={handleGetDirections}
                className="px-3 py-1.5 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
              >
                Directions
              </button>
              <button
                onClick={onClose}
                className="px-3 py-1.5 bg-gray-500 text-white text-sm rounded hover:bg-gray-600"
              >
                Close
              </button>
            </div>
          </div>
          
          <div className="relative">
            <div 
              ref={mapRef} 
              className="w-full h-96 md:h-[500px] lg:h-[600px] rounded-b-2xl"
            />
            {!mapLoaded && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-b-2xl">
                <div className="text-center">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
                  <p className="mt-4 text-gray-600">Loading map...</p>
                </div>
              </div>
            )}
          </div>
          
          <div className="p-3 bg-gray-50 rounded-b-2xl border-t border-gray-200">
            <div className="text-center text-xs text-gray-600">
              <div>Coordinates: {latitude.toFixed(6)}, {longitude.toFixed(6)}</div>
              <div className="mt-1">© Google Maps • OpenStreetMap • Click markers for details</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
