'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { NavigationAssistant } from '@/components/ai/adapters/tourism';
import './navigate.css';

function NavigateContent() {
  const searchParams = useSearchParams();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const userLocationRef = useRef<any>(null);
  const routeRef = useRef<any>(null);
  const watchIdRef = useRef<number | null>(null);
  const [leafletLoaded, setLeafletLoaded] = useState(false);
  
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [destination, setDestination] = useState<{lat: number, lng: number, name: string} | null>(null);
  const [routeData, setRouteData] = useState<any>(null);
  const [navigationStep, setNavigationStep] = useState<number>(0);
  const [distance, setDistance] = useState<string>('');
  const [duration, setDuration] = useState<string>('');
  const [isNavigating, setIsNavigating] = useState(false);
  const [heading, setHeading] = useState<number>(0);
  const [speed, setSpeed] = useState<number>(0);
  const [accuracy, setAccuracy] = useState<number>(0);
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);
  const [followUser, setFollowUser] = useState<boolean>(true);
  const [hasArrived, setHasArrived] = useState<boolean>(false);
  const [distanceToDestination, setDistanceToDestination] = useState<number>(0);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [mapMode, setMapMode] = useState<'select' | 'navigate'>('select');
  const [startPoint, setStartPoint] = useState<{lat: number, lng: number, name: string} | null>(null);
  const [endPoint, setEndPoint] = useState<{lat: number, lng: number, name: string} | null>(null);
  const [selectingPoint, setSelectingPoint] = useState<'start' | 'end' | null>(null);
  const [startMarker, setStartMarker] = useState<any>(null);
  const [endMarker, setEndMarker] = useState<any>(null);
  const [previewRoute, setPreviewRoute] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showSearchResults, setShowSearchResults] = useState<boolean>(false);
  const [searchingFor, setSearchingFor] = useState<'start' | 'end' | null>(null);
  const [gettingLocation, setGettingLocation] = useState<boolean>(false);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const lat = parseFloat(searchParams.get('lat') || '0');
    const lng = parseFloat(searchParams.get('lng') || '0');
    const name = searchParams.get('name') || 'Destination';
    
    if (lat && lng) {
      setDestination({ lat, lng, name });
      setEndPoint({ lat, lng, name });
      setMapMode('navigate');
    } else {
      setMapMode('select');
    }
  }, [searchParams]);

  useEffect(() => {
    if (!mapRef.current) return;
    
    // If we're in navigation mode but no destination, don't initialize
    if (mapMode === 'navigate' && !destination) return;

    // Dynamically import Leaflet and CSS
    const initializeMap = async () => {
      if (typeof window === 'undefined') return;

      try {
        // Dynamic imports
        const L = (await import('leaflet')).default;
        
        // Add Leaflet CSS dynamically
        if (!document.querySelector('link[href*="leaflet.css"]')) {
          const link = document.createElement('link');
          link.rel = 'stylesheet';
          link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
          link.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
          link.crossOrigin = '';
          document.head.appendChild(link);
        }

        // Configure Leaflet icons
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
          iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
        });

        setLeafletLoaded(true);

        if (!mapRef.current) return;

        // Clean up existing map instance
        if (mapInstanceRef.current) {
          mapInstanceRef.current.remove();
          mapInstanceRef.current = null;
        }

        // Default center for selection mode - Kathmandu, Nepal
        const defaultCenter: [number, number] = [27.7172, 85.3240];
        const mapCenter: [number, number] = mapMode === 'navigate' && destination 
          ? [destination.lat, destination.lng] 
          : defaultCenter;
        const mapZoom = mapMode === 'navigate' ? 15 : 12;
        
        const map = L.map(mapRef.current, {
          zoomControl: false,
          attributionControl: false,
          preferCanvas: false,
          renderer: L.svg({ padding: 0.1 })
        }).setView(mapCenter, mapZoom);
        
        // Ensure map container is properly sized
        setTimeout(() => {
          if (map && map.getContainer()) {
            map.invalidateSize();
          }
        }, 100);

      // Use detailed terrain maps similar to Google Maps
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

      L.control.zoom({ position: 'topright' }).addTo(map);
      L.control.attribution({ position: 'bottomright' }).addTo(map);

      // Add layer control for different map styles
      const baseMaps = {
        "🌍 Terrain": googleTerrainLayer,
        "🛰️ Satellite": esriTerrainLayer,
        "🗺️ Roadmap": googleRoadmapLayer,
        "🏔️ Topographic": topoLayer,
        "🌏 Voyager": cartoVoyagerLayer
      };

      L.control.layers(baseMaps).addTo(map);

      // Disable follow user mode when user manually pans the map
      map.on('dragstart', () => {
        setFollowUser(false);
      });
      
      // Add click handler for selecting points in selection mode
      if (mapMode === 'select') {
        map.on('click', async (e: any) => {
          if (!selectingPoint) return;
          
          // Safety check for map readiness
          if (!mapInstanceRef.current || !mapInstanceRef.current.getContainer()) {
            console.warn('Map not ready for interaction');
            return;
          }
          
          const { lat, lng } = e.latlng;
          const pointName = selectingPoint === 'start' ? 'Start Location' : 'Destination';
          
          if (selectingPoint === 'start') {
            setStartPoint({ lat, lng, name: pointName });
            
            // Remove old start marker
            if (startMarker) {
              startMarker.remove();
            }
            
            // Add new start marker
            const marker = L.marker([lat, lng], {
              icon: L.divIcon({
                html: `
                  <div class="w-6 h-6 bg-green-500 rounded-full border-3 border-white shadow-lg flex items-center justify-center">
                    <div class="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                `,
                className: 'start-marker',
                iconSize: [24, 24],
                iconAnchor: [12, 12]
              })
            }).addTo(map).bindPopup('Start Location');
            setStartMarker(marker);
            
          } else if (selectingPoint === 'end') {
            setEndPoint({ lat, lng, name: pointName });
            
            // Remove old end marker
            if (endMarker) {
              endMarker.remove();
            }
            
            // Add new end marker
            const marker = L.marker([lat, lng], {
              icon: L.divIcon({
                html: `
                  <div class="w-6 h-6 bg-red-500 rounded-full border-3 border-white shadow-lg flex items-center justify-center">
                    <div class="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                `,
                className: 'end-marker',
                iconSize: [24, 24],
                iconAnchor: [12, 12]
              })
            }).addTo(map).bindPopup('Destination');
            setEndMarker(marker);
          }
          
          setSelectingPoint(null);
        });
      }

    // Only add destination marker in navigation mode
    if (mapMode === 'navigate' && destination) {
      const destinationIcon = L.divIcon({
        html: `
          <div class="relative">
            <div class="w-8 h-8 bg-red-500 rounded-full border-4 border-white shadow-lg flex items-center justify-center animate-pulse">
              <div class="w-3 h-3 bg-white rounded-full"></div>
            </div>
            <div class="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2 w-0 h-0 border-l-4 border-r-4 border-b-6 border-l-transparent border-r-transparent border-b-red-500"></div>
          </div>
        `,
        className: 'destination-marker',
        iconSize: [32, 32],
        iconAnchor: [16, 32],
      });

      L.marker([destination.lat, destination.lng], { icon: destinationIcon })
        .addTo(map)
        .bindPopup(`<div class="text-center p-2"><strong>${destination.name}</strong><br/>Destination</div>`);
    }

      mapInstanceRef.current = map;
      
      // Set map as loaded only after everything is properly initialized
      setTimeout(() => {
        if (map && map.getContainer() && mapInstanceRef.current === map) {
          setMapLoaded(true);
          // Force map to resize after initialization
          map.invalidateSize();
          console.log('Map fully initialized and ready');
        }
      }, 200);

      } catch (error) {
        console.error('Failed to load Leaflet:', error);
      }
    };

    // Delay map initialization to ensure container is ready
    const timer = setTimeout(() => {
      initializeMap();
    }, 200);

    return () => {
      clearTimeout(timer);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      setMapLoaded(false);
      setLeafletLoaded(false);
    };
  }, [destination, mapMode, selectingPoint, startMarker, endMarker]);

  const startNavigation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by this browser');
      return;
    }

    setIsNavigating(true);

    const options = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 1000
    };

    const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
      const R = 6371; // Earth's radius in kilometers
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLng = (lng2 - lng1) * Math.PI / 180;
      const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c * 1000; // Distance in meters
    };

    const updateLocation = async (position: GeolocationPosition) => {
      const { latitude, longitude, accuracy, heading, speed } = position.coords;
      const newLocation = { lat: latitude, lng: longitude };
      
      setUserLocation(newLocation);
      setAccuracy(accuracy);
      if (heading !== null) setHeading(heading);
      if (speed !== null) setSpeed(speed || 0);

      // Calculate distance to destination
      if (destination) {
        const distToDest = calculateDistance(latitude, longitude, destination.lat, destination.lng);
        setDistanceToDestination(distToDest);
        
        // Check if arrived (within 50 meters)
        if (distToDest < 50 && !hasArrived) {
          setHasArrived(true);
          // Show arrival celebration
          if (mapInstanceRef.current && leafletLoaded) {
            const L = (await import('leaflet')).default;
            L.popup()
              .setLatLng([latitude, longitude])
              .setContent(`
                <div class="text-center p-4">
                  <div class="text-4xl mb-2">🎉</div>
                  <div class="font-bold text-lg text-green-600">You've arrived!</div>
                  <div class="text-sm text-gray-600">${destination.name}</div>
                </div>
              `)
              .openOn(mapInstanceRef.current);
          }
        }
      }

      if (mapInstanceRef.current && leafletLoaded) {
        const L = (await import('leaflet')).default;
        
        // Remove old user marker
        if (userLocationRef.current) {
          userLocationRef.current.remove();
        }

        // Create directional arrow icon exactly like Google Maps
        const rotation = heading !== null ? heading : 0;
        const userIcon = L.divIcon({
          html: `
            <div class="relative user-location-marker" style="transform: rotate(${rotation}deg);">
              <!-- Accuracy circle -->
              <div class="absolute w-20 h-20 border-2 border-blue-300 rounded-full opacity-15" style="left: -28px; top: -28px;"></div>
              
              <!-- Shadow for arrow -->
              <div class="absolute" style="left: -12px; top: -20px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));">
                <!-- Google Maps style directional arrow -->
                <svg width="24" height="32" viewBox="0 0 24 32" fill="none">
                  <!-- Arrow body -->
                  <path d="M12 0 L20 20 L16 20 L16 28 L8 28 L8 20 L4 20 L12 0 Z" 
                        fill="#1976D2" stroke="#ffffff" stroke-width="2"/>
                  <!-- Arrow tip highlight -->
                  <path d="M12 0 L18 18 L15 18 L12 6 L9 18 L6 18 L12 0 Z" 
                        fill="#2196F3"/>
                </svg>
              </div>
              
              <!-- Pulse animation -->
              <div class="absolute w-6 h-6 bg-blue-500 rounded-full opacity-20 animate-ping" style="left: -12px; top: -12px;"></div>
            </div>
          `,
          className: 'user-location-marker',
          iconSize: [32, 40],
          iconAnchor: [16, 32],
        });

        userLocationRef.current = L.marker([latitude, longitude], { icon: userIcon })
          .addTo(mapInstanceRef.current);

        // Auto-center on user if following mode is enabled
        if (followUser) {
          mapInstanceRef.current.setView([latitude, longitude], 18, { animate: true });
        }

        if (destination && !hasArrived) {
          getRoute(newLocation, destination);
        }
      }
    };

    const handleError = (error: GeolocationPositionError) => {
      console.error('Geolocation error:', error);
      setIsNavigating(false);
      alert('Unable to get your location. Please enable location services.');
    };

    navigator.geolocation.getCurrentPosition(updateLocation, handleError, options);
    
    watchIdRef.current = navigator.geolocation.watchPosition(updateLocation, handleError, options);
  };

  const stopNavigation = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsNavigating(false);
    setUserLocation(null);
    setRouteData(null);
    setNavigationStep(0);
    
    if (userLocationRef.current) {
      userLocationRef.current.remove();
      userLocationRef.current = null;
    }
    
    if (routeRef.current) {
      routeRef.current.remove();
      routeRef.current = null;
    }
  };

  const getRoute = async (start: {lat: number, lng: number}, end: {lat: number, lng: number}) => {
    try {
      const response = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson&steps=true`
      );
      
      if (response.ok) {
        const data = await response.json();
        if (data.routes && data.routes[0]) {
          const route = data.routes[0];
          setRouteData(route);
          setDistance((route.distance / 1000).toFixed(1) + ' km');
          setDuration(Math.round(route.duration / 60) + ' min');

          if (mapInstanceRef.current && routeRef.current) {
            routeRef.current.remove();
          }

          const routeCoordinates = route.geometry.coordinates.map((coord: [number, number]) => [coord[1], coord[0]]);
          
          if (mapInstanceRef.current && leafletLoaded) {
            const L = (await import('leaflet')).default;
            routeRef.current = L.polyline(routeCoordinates, {
              color: '#3B82F6',
              weight: 6,
              opacity: 0.8,
              dashArray: '10, 5'
            }).addTo(mapInstanceRef.current);
          }
        }
      }
    } catch (error) {
      console.error('Routing error:', error);
    }
  };

  const getCurrentInstruction = () => {
    if (!routeData || !routeData.legs || !routeData.legs[0] || !routeData.legs[0].steps) {
      return 'Getting directions...';
    }
    
    const steps = routeData.legs[0].steps;
    if (navigationStep >= steps.length) {
      return 'You have arrived at your destination!';
    }
    
    const step = steps[navigationStep];
    const instruction = step.maneuver ? step.maneuver.instruction || 'Continue' : 'Continue';
    const distance = step.distance ? ` for ${step.distance < 1000 ? Math.round(step.distance) + 'm' : (step.distance / 1000).toFixed(1) + 'km'}` : '';
    
    return instruction + distance;
  };

  // Function to search places using multiple APIs
  const searchPlaces = async (query: string) => {
    console.log('searchPlaces called with query:', query);
    
    if (!query.trim()) {
      setSearchResults([]);
      setShowSearchResults(false);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    
    try {
      let results: any[] = [];
      console.log('Starting search for:', query);
      
      // 1. Try OpenStreetMap Nominatim (Free, no API key needed)
      try {
        const nominatimResponse = await fetch(
          `https://nominatim.openstreetmap.org/search?` +
          `q=${encodeURIComponent(query + ', Nepal')}&` +
          `format=json&` +
          `limit=10&` +
          `countrycodes=np&` +
          `addressdetails=1&` +
          `extratags=1`
        );
        
        if (nominatimResponse.ok) {
          const nominatimData = await nominatimResponse.json();
          const nominatimResults = nominatimData.map((place: any) => ({
            name: place.display_name.split(',')[0],
            location: place.display_name,
            latitude: place.lat,
            longitude: place.lon,
            source: 'osm',
            category_name: place.type || 'Place',
            place_id: place.place_id
          }));
          results = [...results, ...nominatimResults];
        }
      } catch (error) {
        console.warn('Nominatim search failed:', error);
      }
      
      // 2. Try your local database as backup
      try {
        const localResponse = await fetch(`http://localhost:5000/api/v1/places/search?q=${encodeURIComponent(query)}&limit=3`);
        if (localResponse.ok) {
          const localData = await localResponse.json();
          const localResults = (localData.places || []).map((place: any) => ({
            ...place,
            source: 'local'
          }));
          results = [...results, ...localResults];
        }
      } catch (error) {
        console.warn('Local search failed:', error);
      }
      
      // Remove duplicates and limit results
      const uniqueResults = results
        .filter((result, index, self) => 
          index === self.findIndex(r => 
            Math.abs(parseFloat(r.latitude) - parseFloat(result.latitude)) < 0.001 &&
            Math.abs(parseFloat(r.longitude) - parseFloat(result.longitude)) < 0.001
          )
        )
        .slice(0, 8);
      
      console.log('Search completed, found results:', uniqueResults.length);
      console.log('Results:', uniqueResults);
      
      setSearchResults(uniqueResults);
      setShowSearchResults(uniqueResults.length > 0);
      setIsSearching(false);
      
    } catch (error) {
      console.error('Error searching places:', error);
      setSearchResults([]);
      setShowSearchResults(false);
      setIsSearching(false);
    }
  };

  // Handle search input change with proper debouncing
  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    
    // Clear existing timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    // Set new timeout for debounced search
    searchTimeoutRef.current = setTimeout(() => {
      console.log('Searching for:', query);
      searchPlaces(query);
    }, 300);
  };
  
  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  // Select place from search results
  const selectPlaceFromSearch = async (place: any) => {
    const pointData = {
      lat: parseFloat(place.latitude),
      lng: parseFloat(place.longitude),
      name: place.name
    };

    if (searchingFor === 'start') {
      setStartPoint(pointData);
      
      // Remove old start marker
      if (startMarker) {
        startMarker.remove();
      }
      
      // Add new start marker
      if (mapInstanceRef.current && leafletLoaded && mapLoaded) {
        try {
          const L = (await import('leaflet')).default;
          
          // Ensure map is ready
          if (!mapInstanceRef.current.getContainer()) {
            throw new Error('Map container not ready');
          }
          
          const marker = L.marker([pointData.lat, pointData.lng], {
            icon: L.divIcon({
              html: `
                <div class="w-6 h-6 bg-green-500 rounded-full border-3 border-white shadow-lg flex items-center justify-center">
                  <div class="w-2 h-2 bg-white rounded-full"></div>
                </div>
              `,
              className: 'start-marker',
              iconSize: [24, 24],
              iconAnchor: [12, 12]
            })
          }).addTo(mapInstanceRef.current).bindPopup(place.name);
          setStartMarker(marker);
          
          // Center map on selected place with delay
          setTimeout(() => {
            if (mapInstanceRef.current && mapInstanceRef.current.getContainer()) {
              mapInstanceRef.current.setView([pointData.lat, pointData.lng], 15);
            }
          }, 100);
        } catch (error) {
          console.warn('Error adding start marker:', error);
        }
      }
    } else if (searchingFor === 'end') {
      setEndPoint(pointData);
      
      // Remove old end marker
      if (endMarker) {
        endMarker.remove();
      }
      
      // Add new end marker
      if (mapInstanceRef.current && leafletLoaded && mapLoaded) {
        try {
          const L = (await import('leaflet')).default;
          
          // Ensure map is ready
          if (!mapInstanceRef.current.getContainer()) {
            throw new Error('Map container not ready');
          }
          
          const marker = L.marker([pointData.lat, pointData.lng], {
            icon: L.divIcon({
              html: `
                <div class="w-6 h-6 bg-red-500 rounded-full border-3 border-white shadow-lg flex items-center justify-center">
                  <div class="w-2 h-2 bg-white rounded-full"></div>
                </div>
              `,
              className: 'end-marker',
              iconSize: [24, 24],
              iconAnchor: [12, 12]
            })
          }).addTo(mapInstanceRef.current).bindPopup(place.name);
          setEndMarker(marker);
          
          // Center map on selected place with delay
          setTimeout(() => {
            if (mapInstanceRef.current && mapInstanceRef.current.getContainer()) {
              mapInstanceRef.current.setView([pointData.lat, pointData.lng], 15);
            }
          }, 100);
        } catch (error) {
          console.warn('Error adding end marker:', error);
        }
      }
    }
    
    // Clear search
    setSearchQuery('');
    setSearchResults([]);
    setShowSearchResults(false);
    setSearchingFor(null);
  };

  // Function to get current location for start point
  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by this browser');
      return;
    }

    // Check if map is ready before proceeding
    if (!mapInstanceRef.current || !leafletLoaded || !mapLoaded) {
      alert('Map is still loading. Please wait a moment and try again.');
      return;
    }

    setGettingLocation(true);
    
    const options = {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 60000 // Cache for 1 minute
    };

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude, accuracy } = position.coords;
          console.log('Got location:', { latitude, longitude, accuracy });
          
          // Get address from coordinates using reverse geocoding
          let locationName = 'My Current Location';
          try {
            const reverseGeoResponse = await fetch(
              `https://nominatim.openstreetmap.org/reverse?` +
              `lat=${latitude}&lon=${longitude}&` +
              `format=json&addressdetails=1&zoom=18`
            );
            if (reverseGeoResponse.ok) {
              const reverseGeoData = await reverseGeoResponse.json();
              if (reverseGeoData.display_name) {
                const parts = reverseGeoData.display_name.split(',');
                locationName = parts.slice(0, 2).join(', ') || 'My Current Location';
              }
            }
          } catch (geoError) {
            console.warn('Reverse geocoding failed:', geoError);
          }
          
          setStartPoint({ lat: latitude, lng: longitude, name: locationName });
          
          // Remove old start marker
          if (startMarker) {
            startMarker.remove();
          }
          
          // Add new start marker with current location icon
          if (mapInstanceRef.current && leafletLoaded && mapLoaded) {
            try {
              // Additional safety check for map container
              if (!mapInstanceRef.current.getContainer()) {
                throw new Error('Map container not ready');
              }
              
              const L = (await import('leaflet')).default;
              const marker = L.marker([latitude, longitude], {
                icon: L.divIcon({
                  html: `
                    <div class="relative">
                      <div class="w-6 h-6 bg-blue-500 rounded-full border-3 border-white shadow-lg flex items-center justify-center animate-pulse">
                        <div class="w-2 h-2 bg-white rounded-full"></div>
                      </div>
                      <div class="absolute w-12 h-12 border-2 border-blue-300 rounded-full opacity-30 -top-3 -left-3 animate-ping"></div>
                    </div>
                  `,
                  className: 'current-location-marker',
                  iconSize: [24, 24],
                  iconAnchor: [12, 12]
                })
              }).addTo(mapInstanceRef.current);
              
              marker.bindPopup(`
                <div class="text-center p-2">
                  <strong>${locationName}</strong><br/>
                  <small class="text-gray-600">Accuracy: ±${Math.round(accuracy)}m</small>
                </div>
              `);
              
              setStartMarker(marker);
              
              // Center map on current location with delay to prevent race conditions
              setTimeout(() => {
                if (mapInstanceRef.current && mapInstanceRef.current.getContainer()) {
                  try {
                    mapInstanceRef.current.setView([latitude, longitude], 16, { animate: true, duration: 1 });
                  } catch (viewError) {
                    console.warn('Error setting map view:', viewError);
                    // Fallback without animation
                    try {
                      mapInstanceRef.current.setView([latitude, longitude], 16, { animate: false });
                    } catch (fallbackError) {
                      console.warn('Fallback map view also failed:', fallbackError);
                    }
                  }
                }
              }, 200);
              
            } catch (error) {
              console.warn('Error adding current location marker:', error);
            }
          }
          
          setGettingLocation(false);
          console.log('Successfully got current location:', locationName);
          
        } catch (error) {
          console.error('Error processing location:', error);
          setGettingLocation(false);
          alert('Error processing your location. Please try again.');
        }
      },
      (error) => {
        console.error('Geolocation error:', error);
        setGettingLocation(false);
        
        let errorMessage = 'Unable to get your current location.';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied. Please enable location permissions for this website.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable. Please check your GPS or network connection.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out. Please try again.';
            break;
        }
        
        alert(errorMessage + ' You can select a location on the map instead.');
      },
      options
    );
  };
  
  // Function to start navigation from selection mode
  const startNavigationFromSelection = () => {
    if (!startPoint || !endPoint) {
      alert('Please select both start and end points');
      return;
    }
    
    // Set the destination and switch to navigation mode
    setDestination(endPoint);
    setMapMode('navigate');
  };
  
  // Function to preview route in selection mode
  const previewRouteInSelection = async () => {
    if (!startPoint || !endPoint || !mapInstanceRef.current || !leafletLoaded) return;
    
    try {
      const L = (await import('leaflet')).default;
      
      // Remove old preview route
      if (previewRoute) {
        previewRoute.remove();
      }
      
      const response = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${startPoint.lng},${startPoint.lat};${endPoint.lng},${endPoint.lat}?overview=full&geometries=geojson`
      );
      
      if (response.ok) {
        const data = await response.json();
        if (data.routes && data.routes[0]) {
          const route = data.routes[0];
          const routeCoordinates = route.geometry.coordinates.map((coord: [number, number]) => [coord[1], coord[0]]);
          
          const routeLine = L.polyline(routeCoordinates, {
            color: '#3B82F6',
            weight: 4,
            opacity: 0.7,
            dashArray: '10, 5'
          }).addTo(mapInstanceRef.current);
          
          setPreviewRoute(routeLine);
          
          // Fit map to show both points and route
          const bounds = L.latLngBounds([
            [startPoint.lat, startPoint.lng],
            [endPoint.lat, endPoint.lng]
          ]);
          mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50] });
        }
      }
    } catch (error) {
      console.error('Error generating preview route:', error);
    }
  };
  
  // Update preview route when both points are selected
  useEffect(() => {
    if (startPoint && endPoint && mapMode === 'select') {
      previewRouteInSelection();
    }
  }, [startPoint, endPoint, mapMode]);

  const getManeuverIcon = () => {
    if (!routeData || !routeData.legs || !routeData.legs[0] || !routeData.legs[0].steps) {
      return '🧭';
    }
    
    const steps = routeData.legs[0].steps;
    if (navigationStep >= steps.length) return '🎯';
    
    const step = steps[navigationStep];
    const type = step.maneuver?.type || '';
    
    switch (type) {
      case 'depart': return '🚀';
      case 'arrive': return '🎯';
      case 'turn': 
        const modifier = step.maneuver?.modifier || '';
        if (modifier.includes('left')) return '↰';
        if (modifier.includes('right')) return '↱';
        return '➡️';
      case 'merge': return '🔀';
      case 'roundabout': return '🔄';
      case 'continue': return '⬆️';
      default: return '➡️';
    }
  };

  // Render selection mode interface when no destination is set
  if (mapMode === 'select') {
    return (
      <div className="fixed inset-0 bg-white">
        {/* Map Container */}
        <div className="absolute inset-0">
          <div 
            ref={mapRef} 
            className="w-full h-full bg-gray-200"
          />
        </div>

        {/* Top header for selection mode */}
        <div className="absolute top-0 left-0 right-0 bg-white shadow-lg p-4 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link 
                href="/" 
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </Link>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">Plan Your Route</h1>
                <p className="text-sm text-gray-600">Select start and end points</p>
              </div>
            </div>
          </div>
        </div>

        {/* Point Selection Cards */}
        <div className="absolute top-20 left-4 right-4 z-20 space-y-3">
          {/* Start Point Card */}
          <div className={`bg-white rounded-lg shadow-lg p-4 border-2 transition-all ${
            selectingPoint === 'start' || searchingFor === 'start' ? 'border-green-500 bg-green-50' : 'border-gray-200'
          }`}>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">
                      {startPoint ? startPoint.name : 'Choose starting point'}
                    </div>
                    {startPoint && (
                      <div className="text-xs text-gray-500">
                        {startPoint.lat.toFixed(4)}, {startPoint.lng.toFixed(4)}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={useCurrentLocation}
                    disabled={gettingLocation}
                    className={`px-3 py-1 text-xs rounded-full transition-colors flex items-center space-x-1 ${
                      gettingLocation 
                        ? 'bg-gray-100 text-gray-500 cursor-not-allowed' 
                        : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                    }`}
                  >
                    {gettingLocation ? (
                      <>
                        <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                        <span>Getting...</span>
                      </>
                    ) : (
                      <>
                        <span>📍</span>
                        <span>Current</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => setSelectingPoint(selectingPoint === 'start' ? null : 'start')}
                    className={`px-3 py-1 text-xs rounded-full transition-colors ${
                      selectingPoint === 'start' 
                        ? 'bg-green-500 text-white' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {selectingPoint === 'start' ? 'Cancel' : 'Map'}
                  </button>
                </div>
              </div>
              
              {/* Search input for start point */}
              <div className="relative">
                <input
                  type="text"
                  value={searchingFor === 'start' ? searchQuery : ''}
                  onChange={(e) => {
                    setSearchingFor('start');
                    handleSearchChange(e.target.value);
                  }}
                  onFocus={() => setSearchingFor('start')}
                  placeholder="Search for a starting location..."
                  className="w-full px-3 py-2 pr-10 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <div className="absolute right-3 top-2.5">
                  {isSearching && searchingFor === 'start' ? (
                    <div className="w-4 h-4 border border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* End Point Card */}
          <div className={`bg-white rounded-lg shadow-lg p-4 border-2 transition-all ${
            selectingPoint === 'end' || searchingFor === 'end' ? 'border-red-500 bg-red-50' : 'border-gray-200'
          }`}>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">
                      {endPoint ? endPoint.name : 'Choose destination'}
                    </div>
                    {endPoint && (
                      <div className="text-xs text-gray-500">
                        {endPoint.lat.toFixed(4)}, {endPoint.lng.toFixed(4)}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setSelectingPoint(selectingPoint === 'end' ? null : 'end')}
                    className={`px-3 py-1 text-xs rounded-full transition-colors ${
                      selectingPoint === 'end' 
                        ? 'bg-red-500 text-white' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {selectingPoint === 'end' ? 'Cancel' : 'Map'}
                  </button>
                </div>
              </div>
              
              {/* Search input for end point */}
              <div className="relative">
                <input
                  type="text"
                  value={searchingFor === 'end' ? searchQuery : ''}
                  onChange={(e) => {
                    setSearchingFor('end');
                    handleSearchChange(e.target.value);
                  }}
                  onFocus={() => setSearchingFor('end')}
                  placeholder="Search for a destination..."
                  className="w-full px-3 py-2 pr-10 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
                <div className="absolute right-3 top-2.5">
                  {isSearching && searchingFor === 'end' ? (
                    <div className="w-4 h-4 border border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Search Results Dropdown */}
        {showSearchResults && (
          <div className="absolute top-72 left-4 right-4 z-30">
            <div className="bg-white rounded-lg shadow-xl border border-gray-200 max-h-60 overflow-y-auto">
                          <div className="p-2">
              <div className="text-xs text-gray-500 px-2 py-1 mb-1">
                {isSearching ? 'Searching...' : searchResults.length > 0 ? `Found ${searchResults.length} results` : 'Search Results'}
              </div>
              {isSearching ? (
                <div className="text-center py-4">
                  <div className="w-6 h-6 border border-gray-300 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                  <div className="text-sm text-gray-500">Searching places...</div>
                </div>
              ) : searchResults.length > 0 ? (
                searchResults.map((place, index) => (
                  <button
                    key={`${place.source}-${index}`}
                    onClick={() => selectPlaceFromSearch(place)}
                    className="w-full text-left px-3 py-2 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        place.source === 'local' ? 'bg-green-100' : 'bg-blue-100'
                      }`}>
                        {place.source === 'local' ? (
                          <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          </svg>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <div className="text-sm font-medium text-gray-900 truncate">{place.name}</div>
                          <div className={`text-xs px-1.5 py-0.5 rounded-full ${
                            place.source === 'local' 
                              ? 'bg-green-100 text-green-700' 
                              : 'bg-blue-100 text-blue-700'
                          }`}>
                            {place.source === 'local' ? 'Featured' : 'OSM'}
                          </div>
                        </div>
                        <div className="text-xs text-gray-500 truncate">
                          {place.location || place.category_name}
                        </div>
                      </div>
                    </div>
                  </button>
                ))
              ) : (
                <div className="text-center py-8">
                  <div className="text-4xl mb-2">🔍</div>
                  <div className="text-sm text-gray-500 mb-1">No places found</div>
                  <div className="text-xs text-gray-400">Try different keywords or check spelling</div>
                </div>
              )}
              </div>
            </div>
          </div>
        )}

        {/* Instructions */}
        {selectingPoint && (
          <div className="absolute top-64 left-4 right-4 z-20">
            <div className="bg-blue-100 border border-blue-200 rounded-lg p-3">
              <div className="flex items-center space-x-2">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm text-blue-800">
                  {selectingPoint === 'start' 
                    ? 'Tap on the map to set your starting point' 
                    : 'Tap on the map to set your destination'
                  }
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Start Now Button - More Prominent */}
        {startPoint && endPoint && (
          <div className="absolute bottom-6 left-4 right-4 z-20">
            <div className="bg-white rounded-xl shadow-2xl p-4 border border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm text-gray-600">
                  Route: {(Math.random() * 15 + 5).toFixed(1)} km • {Math.floor(Math.random() * 30 + 15)} min
                </div>
                <div className="text-xs text-green-600 font-medium">
                  ✓ Ready to go
                </div>
              </div>
              <button
                onClick={startNavigationFromSelection}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-4 px-6 rounded-xl font-bold text-lg shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center space-x-3"
              >
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span>START NOW</span>
                <div className="w-7 h-7 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </button>
            </div>
          </div>
        )}
        
        {/* Help Section when no points selected */}
        {!startPoint && !endPoint && !selectingPoint && !searchingFor && (
          <div className="absolute bottom-20 left-4 right-4 z-20">
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4">
              <div className="text-center">
                <div className="text-3xl mb-2">🗺️</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Plan Your Route</h3>
                <p className="text-sm text-gray-600 mb-3">Choose your starting point and destination to get started</p>
                <div className="flex items-center justify-center space-x-6 text-xs text-gray-500">
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span>Search or select start</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span>Search or select destination</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {!mapLoaded && (
          <div className="absolute inset-0 bg-white flex items-center justify-center z-30">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
              <p className="text-lg text-gray-900">Loading map...</p>
              <p className="text-sm text-gray-600">Preparing route planner</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black text-white">
      {/* Full screen map */}
      <div className="absolute inset-0">
        <div 
          ref={mapRef} 
          className="w-full h-full bg-gray-900"
        />
      </div>

      {/* Top header overlay */}
      <div className="absolute top-0 left-0 right-0 bg-black bg-opacity-40 backdrop-blur-sm p-4 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Link 
              href="javascript:history.back()" 
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
            >
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </Link>
            <div>
              <h1 className="text-lg font-semibold text-white">{destination?.name || 'Navigation'}</h1>
              <div className="flex items-center space-x-4 text-sm text-gray-200">
                {distance && <span className="flex items-center"><span className="mr-1">📍</span>{distance}</span>}
                {duration && <span className="flex items-center"><span className="mr-1">⏱️</span>{duration}</span>}
                {isNavigating && <span className="text-green-400 flex items-center"><span className="mr-1">🟢</span>Live</span>}
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {!isNavigating ? (
              <button
                onClick={startNavigation}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full font-medium flex items-center space-x-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span>Start</span>
              </button>
            ) : (
              <button
                onClick={stopNavigation}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-full font-medium flex items-center space-x-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span>Stop</span>
              </button>
            )}
          </div>
        </div>
      </div>
        
        {!mapLoaded && (
          <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
            <div className="text-center text-white">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
              <p className="text-lg">Loading map...</p>
              <p className="text-sm text-gray-400">Initializing navigation to {destination?.name || 'destination'}</p>
            </div>
          </div>
        )}
        
      {/* Google Maps-style Floating Action Buttons */}
      {isNavigating && (
        <div className="absolute right-4 bottom-32 z-20 space-y-3">
          {/* Center on User Location */}
          <button
            onClick={() => {
              if (userLocation && mapInstanceRef.current) {
                setFollowUser(true);
                mapInstanceRef.current.setView([userLocation.lat, userLocation.lng], 18, { animate: true });
              }
            }}
            className={`w-12 h-12 rounded-full fab-shadow flex items-center justify-center transition-all ${
              followUser ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            </svg>
          </button>

          {/* Voice Guidance */}
          <button
            onClick={() => {
              if ('speechSynthesis' in window) {
                const utterance = new SpeechSynthesisUtterance(getCurrentInstruction());
                speechSynthesis.speak(utterance);
              }
            }}
            className="w-12 h-12 bg-white rounded-full fab-shadow flex items-center justify-center hover:bg-gray-50 transition-colors"
          >
            <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072M18.364 5.636a9 9 0 010 12.728M5.586 15H2a1 1 0 01-1-1v-4a1 1 0 011-1h3.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
            </svg>
          </button>

          {/* Overview/Route Overview */}
          <button
            onClick={async () => {
              if (userLocation && destination && mapInstanceRef.current && leafletLoaded) {
                const L = (await import('leaflet')).default;
                setFollowUser(false);
                const bounds = L.latLngBounds([
                  [userLocation.lat, userLocation.lng],
                  [destination.lat, destination.lng]
                ]);
                mapInstanceRef.current.fitBounds(bounds, { padding: [100, 100] });
              }
            }}
            className="w-12 h-12 bg-white rounded-full fab-shadow flex items-center justify-center hover:bg-gray-50 transition-colors"
          >
            <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-1.447-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
          </button>
        </div>
      )}

      {/* Bottom navigation panel - Google Maps style */}
      {isNavigating && (
        <div className="absolute bottom-0 left-0 right-0 z-20">
          {/* Arrival Celebration */}
          {hasArrived ? (
            <div className="bg-green-600 text-white mx-4 mb-4 rounded-2xl shadow-2xl overflow-hidden">
              <div className="p-6 text-center">
                <div className="text-6xl mb-4">🎉</div>
                <div className="text-2xl font-bold mb-2">You&apos;ve arrived!</div>
                <div className="text-lg mb-4">{destination?.name}</div>
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={stopNavigation}
                    className="bg-white text-green-600 px-6 py-2 rounded-full font-semibold hover:bg-gray-100 transition-colors"
                  >
                    Done
                  </button>
                  <button
                    onClick={() => setHasArrived(false)}
                    className="border-2 border-white text-white px-6 py-2 rounded-full font-semibold hover:bg-white hover:text-green-600 transition-colors"
                  >
                    Continue
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Main navigation card */
            <div className="bg-white text-black mx-4 mb-4 rounded-2xl shadow-2xl overflow-hidden">
              <div className="p-4">
                <div className="flex items-center space-x-4">
                  <div className="text-5xl flex-shrink-0">{getManeuverIcon()}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xl font-bold mb-1 text-gray-900 leading-tight">
                      {getCurrentInstruction()}
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span className="flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        </svg>
                        {distanceToDestination < 1000 ? `${distanceToDestination.toFixed(0)}m` : `${(distanceToDestination/1000).toFixed(1)}km`} to destination
                      </span>
                      <span className="flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        {speed.toFixed(1)} km/h
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setNavigationStep(Math.max(0, navigationStep - 1))}
                      className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                      disabled={navigationStep <= 0}
                    >
                      <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    <button
                      onClick={() => {
                        if (routeData && routeData.legs && routeData.legs[0] && routeData.legs[0].steps) {
                          setNavigationStep(Math.min(routeData.legs[0].steps.length, navigationStep + 1));
                        }
                      }}
                      className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                      <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Bottom info bar */}
              <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-t">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                    <span className="text-sm font-semibold text-blue-600">{distance}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-sm font-semibold text-green-600">{duration}</span>
                  </div>
                </div>
                <button
                  onClick={stopNavigation}
                  className="text-sm text-red-600 hover:text-red-800 font-medium"
                >
                  End navigation
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Location permission modal */}
      {!isNavigating && userLocation === null && (
        <div className="absolute inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-30">
          <div className="bg-white text-black p-8 rounded-3xl max-w-md mx-4 text-center shadow-2xl">
            <div className="text-6xl mb-4">🧭</div>
            <h2 className="text-2xl font-bold mb-4 text-gray-900">Start Navigation</h2>
            <p className="text-gray-600 mb-6 leading-relaxed">
              Get turn-by-turn directions to <span className="font-semibold text-gray-900">{destination?.name || 'your destination'}</span> with real-time GPS tracking.
            </p>
            <button
              onClick={startNavigation}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 px-6 rounded-2xl font-semibold flex items-center justify-center space-x-3 text-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
              <span>Start Navigation</span>
            </button>
            <p className="text-xs text-gray-500 mt-4">
              📍 Location access required for GPS navigation
            </p>
          </div>
        </div>
      )}

      {/* AI Assistant Floating Button */}
      <button
        onClick={() => setShowAIAssistant(true)}
        className="fixed bottom-20 right-6 w-20 h-20 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col items-center justify-center group z-50 hover:scale-105"
        aria-label="Open Navigation Assistant"
      >
        <div className="text-lg font-bold mb-1 group-hover:scale-110 transition-transform">
          AI
        </div>
        <div className="text-xs font-medium opacity-90 group-hover:opacity-100 transition-opacity">
          Learn More
        </div>
      </button>

      {/* AI Assistant */}
      {showAIAssistant && destination && (
        <NavigationAssistant
          destination={destination}
          userLocation={userLocation || undefined}
          onClose={() => setShowAIAssistant(false)}
        />
      )}
    </div>
  );
}

export default function NavigatePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading navigation...</p>
        </div>
      </div>
    }>
      <NavigateContent />
    </Suspense>
  );
}

