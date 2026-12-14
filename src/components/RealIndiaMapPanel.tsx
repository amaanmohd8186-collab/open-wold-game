import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  AltitudeMode,
  Map as GoogleMap,
  Map3D,
  Map3DCameraChangedEvent,
  MapCameraChangedEvent,
  MapCameraProps,
  MapMode,
  Marker3D,
  Pin,
  useApiLoadingStatus,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Car,
  CloudRain,
  Compass,
  Eye,
  Globe2,
  KeyRound,
  Loader2,
  MapPin,
  Mountain,
  Plane,
  RefreshCw,
  Satellite,
  Search,
  Sun,
  Wind,
} from 'lucide-react';
import { useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions';
import { HudSnapshot, WeatherType } from '../game/types';

export interface RealIndianPlacePreset {
  id: string;
  name: string;
  subtitle: string;
  lat: number;
  lng: number;
  category: 'city' | 'village' | 'landmark';
}

export const REAL_INDIA_PRESETS: RealIndianPlacePreset[] = [
  {
    id: 'delhi_indiagate',
    name: 'India Gate, New Delhi',
    subtitle: 'Delhi NCR · Kartavya Path',
    lat: 28.6129,
    lng: 77.2295,
    category: 'landmark',
  },
  {
    id: 'mumbai_gateway',
    name: 'Gateway of India, Mumbai',
    subtitle: 'Maharashtra · Apollo Bandar',
    lat: 18.922,
    lng: 72.8347,
    category: 'landmark',
  },
  {
    id: 'agra_tajmahal',
    name: 'Taj Mahal, Agra',
    subtitle: 'Uttar Pradesh · Yamuna Bank',
    lat: 27.1751,
    lng: 78.0421,
    category: 'landmark',
  },
  {
    id: 'varanasi_ghats',
    name: 'Dashashwamedh Ghat, Varanasi',
    subtitle: 'Uttar Pradesh · Ganga Ghats',
    lat: 25.3068,
    lng: 83.0104,
    category: 'landmark',
  },
  {
    id: 'amritsar_golden',
    name: 'Golden Temple, Amritsar',
    subtitle: 'Punjab · Harmandir Sahib',
    lat: 31.62,
    lng: 74.8765,
    category: 'landmark',
  },
  {
    id: 'jaipur_hawamahal',
    name: 'Hawa Mahal, Jaipur',
    subtitle: 'Rajasthan · Pink City',
    lat: 26.9239,
    lng: 75.8267,
    category: 'landmark',
  },
  {
    id: 'hiware_bazar',
    name: 'Hiware Bazar Village',
    subtitle: 'Ahilyanagar, Maharashtra (Real Model Gaon)',
    lat: 19.0402,
    lng: 74.7379,
    category: 'village',
  },
  {
    id: 'punsari_village',
    name: 'Punsari Smart Village',
    subtitle: 'Sabarkantha, Gujarat (5G WiFi & Solar Gaon)',
    lat: 23.5162,
    lng: 73.1128,
    category: 'village',
  },
  {
    id: 'mawlynnong_village',
    name: 'Mawlynnong Village',
    subtitle: 'East Khasi Hills, Meghalaya',
    lat: 25.2016,
    lng: 91.9163,
    category: 'village',
  },
  {
    id: 'piplantri_village',
    name: 'Piplantri Village',
    subtitle: 'Rajsamand, Rajasthan',
    lat: 25.0496,
    lng: 73.8548,
    category: 'village',
  },
  {
    id: 'dhordo_village',
    name: 'Dhordo Tent Village, Kutch',
    subtitle: 'Gujarat · White Rann',
    lat: 23.7606,
    lng: 69.5142,
    category: 'village',
  },
  {
    id: 'kumbalangi_village',
    name: 'Kumbalangi Backwater Village',
    subtitle: 'Ernakulam, Kerala',
    lat: 9.8659,
    lng: 76.2869,
    category: 'village',
  },
];

type RealMapViewMode = 'satellite_2d' | 'earth_3d' | 'street_view';

interface SelectedRealPlace {
  name: string;
  subtitle: string;
  lat: number;
  lng: number;
  isVillage: boolean;
}

interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  type?: string;
}

interface WeatherPreview {
  tempC: number;
  windKmh: number;
  condition: string;
  weatherType: WeatherType;
}

interface RealIndiaMapPanelProps {
  hud: HudSnapshot;
  selectedPreset: SelectedRealPlace;
  onSelectPlace: (place: SelectedRealPlace) => void;
  onSyncAndTeleport: (place: SelectedRealPlace) => void;
  onDriveInsidePlace: (place: SelectedRealPlace) => void;
  onToggleRealIndiaSync: () => void;
}

function getGoogleMapsBrowserKey(): string {
  const raw = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (
    !trimmed ||
    trimmed.startsWith('YOUR_') ||
    trimmed.startsWith('MY_') ||
    trimmed.includes('PLACEHOLDER')
  ) {
    return '';
  }
  return trimmed;
}

function decodeWmoWeather(code: number): { condition: string; weatherType: WeatherType } {
  if (code >= 95) return { condition: 'Thunderstorm', weatherType: 'storm' };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return { condition: 'Rain / Showers', weatherType: 'rain' };
  }
  if (code >= 71 && code <= 77) return { condition: 'Snow / Cold', weatherType: 'rain' };
  if (code === 45 || code === 48) return { condition: 'Fog / Mist', weatherType: 'clear' };
  if (code >= 1 && code <= 3) return { condition: 'Partly Cloudy', weatherType: 'clear' };
  return { condition: 'Clear Sky', weatherType: 'clear' };
}

function isLikelyVillageLabel(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    lower.includes('village') ||
    lower.includes('gaon') ||
    lower.includes('gram') ||
    lower.includes('tehsil') ||
    lower.includes('taluka') ||
    lower.includes('mandal') ||
    lower.includes('panchayat')
  );
}

const RealStreetViewPane: React.FC<{
  lat: number;
  lng: number;
  onFallbackToSatellite: () => void;
}> = ({ lat, lng, onFallbackToSatellite }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const panoRef = useRef<google.maps.StreetViewPanorama | null>(null);
  const streetViewLib = useMapsLibrary('streetView');
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');

  useEffect(() => {
    if (!streetViewLib || !containerRef.current) return;
    let cancelled = false;
    setStatus('loading');

    const service = new streetViewLib.StreetViewService();
    service
      .getPanorama({
        location: { lat, lng },
        radius: 2000,
        preference: google.maps.StreetViewPreference.NEAREST,
      })
      .then((res) => {
        if (cancelled || !containerRef.current) return;
        const panoLatLng = res.data?.location?.latLng ?? { lat, lng };
        if (!panoRef.current) {
          panoRef.current = new streetViewLib.StreetViewPanorama(containerRef.current, {
            position: panoLatLng,
            pov: { heading: 15, pitch: 4 },
            visible: true,
            addressControl: true,
            zoomControl: true,
            enableCloseButton: false,
            motionTracking: false,
          });
        } else {
          panoRef.current.setPosition(panoLatLng);
          panoRef.current.setVisible(true);
        }
        setStatus('ready');
      })
      .catch(() => {
        if (cancelled) return;
        setStatus('unavailable');
      });

    return () => {
      cancelled = true;
    };
  }, [streetViewLib, lat, lng]);

  return (
    <div className="relative h-full min-h-[340px] w-full bg-[#071526]">
      <div
        ref={containerRef}
        className={`h-full min-h-[340px] w-full ${status === 'unavailable' ? 'hidden' : 'block'}`}
      />
      {status === 'loading' && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#060913]/75 text-xs font-semibold text-[#cbd5e1]">
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#22d3ee]" />
          Loading 360° Real Street View...
        </div>
      )}
      {status === 'unavailable' && (
        <div className="flex h-full min-h-[340px] flex-col items-center justify-center p-6 text-center">
          <Eye className="h-9 w-9 text-[#fbbf24]" />
          <p className="mt-3 text-sm font-bold text-[#f8fafc]">
            Is exact pin par Google Street View coverage uplabdh nahi hai
          </p>
          <p className="mt-1 max-w-md text-xs text-[#94a3b8]">
            Bahut se rural Indian gaon aur inner khet streets sirf Satellite aur 3D Earth view par dikhte hain.
          </p>
          <button
            type="button"
            onClick={onFallbackToSatellite}
            className="mt-4 flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#22d3ee] px-4 text-xs font-bold text-[#0b101a] hover:bg-[#67e8f9]"
          >
            <Satellite className="h-3.5 w-3.5" />
            <span>Switch to Satellite View</span>
          </button>
        </div>
      )}
    </div>
  );
};

const GoogleMapsExplorerInner: React.FC<{
  selectedPlace: SelectedRealPlace;
  onSelectPlace: (place: SelectedRealPlace) => void;
}> = ({ selectedPlace, onSelectPlace }) => {
  const loadingStatus = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');
  const [viewMode, setViewMode] = useState<RealMapViewMode>('satellite_2d');
  const [searchInput, setSearchInput] = useState('');

  const [camera2D, setCamera2D] = useState<MapCameraProps>(() => ({
    center: { lat: selectedPlace.lat, lng: selectedPlace.lng },
    zoom: selectedPlace.isVillage ? 16 : 15,
  }));

  const [camera3D, setCamera3D] = useState(() => ({
    center: { lat: selectedPlace.lat, lng: selectedPlace.lng, altitude: 40 },
    range: selectedPlace.isVillage ? 1100 : 1500,
    heading: 24,
    tilt: 64,
    roll: 0,
  }));

  useEffect(() => {
    setCamera2D({
      center: { lat: selectedPlace.lat, lng: selectedPlace.lng },
      zoom: selectedPlace.isVillage ? 16 : 15,
    });
    setCamera3D({
      center: { lat: selectedPlace.lat, lng: selectedPlace.lng, altitude: 40 },
      range: selectedPlace.isVillage ? 1100 : 1500,
      heading: 24,
      tilt: 64,
      roll: 0,
    });
  }, [selectedPlace.lat, selectedPlace.lng, selectedPlace.isVillage]);

  const autocompleteOpts = useMemo<Partial<google.maps.places.AutocompleteRequest>>(
    () => ({
      includedRegionCodes: ['IN'],
      language: 'en',
      region: 'IN',
    }),
    [],
  );

  const { suggestions, isLoading, error, retry, resetSession } =
    useAutocompleteSuggestions(searchInput, autocompleteOpts);

  const handleSuggestionPick = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!placesLib || !suggestion.placePrediction) return;
      const place = suggestion.placePrediction.toPlace();
      try {
        await place.fetchFields({
          fields: ['displayName', 'formattedAddress', 'location'],
        });
        const loc = place.location;
        if (loc) {
          const lat = typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat);
          const lng = typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng);
          const name = place.displayName || suggestion.placePrediction.text.text;
          const subtitle = place.formattedAddress || 'Real Location in India';
          onSelectPlace({
            name,
            subtitle,
            lat,
            lng,
            isVillage: isLikelyVillageLabel(`${name} ${subtitle}`),
          });
        }
        setSearchInput('');
        resetSession();
      } catch (err: unknown) {
        console.error('Google Place details fetch error:', err);
      }
    },
    [placesLib, onSelectPlace, resetSession],
  );

  const handleCamera2DChanged = useCallback((ev: MapCameraChangedEvent) => {
    setCamera2D(ev.detail);
  }, []);

  const handleCamera3DChanged = useCallback((ev: Map3DCameraChangedEvent) => {
    setCamera3D((prev) => ({
      ...prev,
      ...ev.detail,
    }));
  }, []);

  if (
    loadingStatus === APILoadingStatus.FAILED ||
    loadingStatus === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <div className="flex h-full min-h-[340px] flex-col items-center justify-center bg-[#071526] p-6 text-center">
        <KeyRound className="h-9 w-9 text-[#fb7185]" />
        <p className="mt-3 text-sm font-bold text-[#f8fafc]">
          Google Maps API Key Verify Nahi Ho Payi
        </p>
        <p className="mt-1 max-w-md text-xs text-[#94a3b8]">
          Check karein ki `VITE_GOOGLE_MAPS_API_KEY` par Maps JavaScript API, Places API (New) aur Map Tiles enabled hain aur domain referrer allowed hai.
        </p>
      </div>
    );
  }

  return (
    <div className="relative flex h-full min-h-[340px] flex-1 flex-col bg-[#071526]">
      {/* Google Maps Top Search & View Switcher Bar */}
      <div className="z-20 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0b101a]/95 px-3 py-2">
        <div className="relative min-w-[210px] flex-1 max-w-md">
          <div className="flex items-center gap-2 rounded-lg border border-white/15 bg-[#141c2b] px-2.5 py-1.5">
            <Search className="h-3.5 w-3.5 shrink-0 text-[#22d3ee]" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search real Indian village, town, city, landmark..."
              className="w-full bg-transparent text-xs text-[#f8fafc] placeholder:text-[#64748b] focus:outline-none"
            />
            {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin text-[#22d3ee]" />}
          </div>

          {error && (
            <div className="mt-1 flex items-center justify-between rounded-lg border border-[#f43f5e]/50 bg-[#450a0a]/90 px-2.5 py-1 text-[11px] text-[#fecdd3]">
              <span>Search error.</span>
              <button
                type="button"
                onClick={retry}
                className="cursor-pointer font-bold underline"
              >
                Retry
              </button>
            </div>
          )}

          {suggestions.length > 0 && (
            <ul className="absolute left-0 right-0 top-full z-40 mt-1 max-h-56 overflow-y-auto rounded-xl border border-[#22d3ee]/40 bg-[#0b101a] p-1 shadow-2xl">
              {suggestions.map((suggestion) => {
                const pred = suggestion.placePrediction;
                if (!pred) return null;
                return (
                  <li key={pred.placeId || pred.text.text}>
                    <button
                      type="button"
                      onClick={() => {
                        void handleSuggestionPick(suggestion);
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[#e2e8f0] hover:bg-[#1e293b]"
                    >
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#f97316]" />
                      <span className="truncate">{pred.text.text}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* 2D Satellite / Photorealistic 3D / 360 Street View Tabs */}
        <div className="flex items-center gap-1 rounded-xl border border-white/15 bg-[#141c2b] p-0.5">
          <button
            type="button"
            onClick={() => setViewMode('satellite_2d')}
            className={`flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg px-2.5 text-[11px] font-bold transition-colors ${
              viewMode === 'satellite_2d'
                ? 'bg-[#22d3ee] text-[#0b101a]'
                : 'text-[#cbd5e1] hover:text-white'
            }`}
          >
            <Satellite className="h-3.5 w-3.5" />
            <span>Satellite</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('earth_3d')}
            className={`flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg px-2.5 text-[11px] font-bold transition-colors ${
              viewMode === 'earth_3d'
                ? 'bg-[#f97316] text-[#0b101a]'
                : 'text-[#cbd5e1] hover:text-white'
            }`}
          >
            <Mountain className="h-3.5 w-3.5" />
            <span>3D Earth</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('street_view')}
            className={`flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg px-2.5 text-[11px] font-bold transition-colors ${
              viewMode === 'street_view'
                ? 'bg-[#34d399] text-[#052e16]'
                : 'text-[#cbd5e1] hover:text-white'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Street View</span>
          </button>
        </div>
      </div>

      {/* Viewport */}
      <div className="relative min-h-[340px] flex-1 w-full">
        {viewMode === 'satellite_2d' && (
          <GoogleMap
            mapId="DEMO_MAP_ID"
            mapTypeId="hybrid"
            {...camera2D}
            onCameraChanged={handleCamera2DChanged}
            gestureHandling="greedy"
            streetViewControl={true}
            mapTypeControl={true}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            className="h-full w-full"
            style={{ width: '100%', height: '100%' }}
            onClick={(ev) => {
              if (!ev.detail.latLng) return;
              onSelectPlace({
                name: 'Pinned India Location',
                subtitle: `${ev.detail.latLng.lat.toFixed(4)}, ${ev.detail.latLng.lng.toFixed(4)}`,
                lat: ev.detail.latLng.lat,
                lng: ev.detail.latLng.lng,
                isVillage: true,
              });
            }}
          >
            <AdvancedMarker position={{ lat: selectedPlace.lat, lng: selectedPlace.lng }}>
              <Pin background="#f97316" glyphColor="#ffffff" borderColor="#0b101a" />
            </AdvancedMarker>
            {REAL_INDIA_PRESETS.map((preset) => (
              <AdvancedMarker
                key={preset.id}
                position={{ lat: preset.lat, lng: preset.lng }}
                title={preset.name}
                onClick={() =>
                  onSelectPlace({
                    name: preset.name,
                    subtitle: preset.subtitle,
                    lat: preset.lat,
                    lng: preset.lng,
                    isVillage: preset.category === 'village',
                  })
                }
              >
                <Pin
                  background={preset.category === 'village' ? '#84cc16' : '#22d3ee'}
                  glyphColor="#0b101a"
                  borderColor="#0b101a"
                  scale={0.8}
                />
              </AdvancedMarker>
            ))}
          </GoogleMap>
        )}

        {viewMode === 'earth_3d' && (
          <Map3D
            mode={MapMode.SATELLITE}
            {...camera3D}
            onCameraChanged={handleCamera3DChanged}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%', display: 'block' }}
          >
            <Marker3D
              position={{ lat: selectedPlace.lat, lng: selectedPlace.lng, altitude: 45 }}
              altitudeMode={AltitudeMode.RELATIVE_TO_GROUND}
              extruded
            />
          </Map3D>
        )}

        {viewMode === 'street_view' && (
          <RealStreetViewPane
            lat={selectedPlace.lat}
            lng={selectedPlace.lng}
            onFallbackToSatellite={() => setViewMode('satellite_2d')}
          />
        )}
      </div>
    </div>
  );
};

export const RealIndiaMapPanel: React.FC<RealIndiaMapPanelProps> = ({
  hud,
  onSyncAndTeleport,
  onDriveInsidePlace,
  onToggleRealIndiaSync,
}) => {
  const mapsApiKey = getGoogleMapsBrowserKey();
  const [selectedPlace, setSelectedPlace] = useState<SelectedRealPlace>(() => ({
    name: hud.realWeatherInfo?.placeName ?? REAL_INDIA_PRESETS[0].name,
    subtitle: 'Delhi NCR · Kartavya Path',
    lat: hud.realWeatherInfo?.lat ?? REAL_INDIA_PRESETS[0].lat,
    lng: hud.realWeatherInfo?.lng ?? REAL_INDIA_PRESETS[0].lng,
    isVillage: false,
  }));

  const [fallbackQuery, setFallbackQuery] = useState('');
  const [nominatimResults, setNominatimResults] = useState<NominatimResult[]>([]);
  const [nominatimLoading, setNominatimLoading] = useState(false);
  const [nominatimError, setNominatimError] = useState<string | null>(null);
  const [weatherPreview, setWeatherPreview] = useState<WeatherPreview | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  // Live Open-Meteo real weather preview for selected real Indian coordinate (keyless & CORS-enabled)
  useEffect(() => {
    let cancelled = false;
    setWeatherLoading(true);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${selectedPlace.lat.toFixed(4)}&longitude=${selectedPlace.lng.toFixed(4)}&current=temperature_2m,weather_code,wind_speed_10m`;
    fetch(url)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Weather fetch failed'))))
      .then((data) => {
        if (cancelled || !data?.current) return;
        const decoded = decodeWmoWeather(Number(data.current.weather_code ?? 0));
        setWeatherPreview({
          tempC: Math.round(Number(data.current.temperature_2m ?? 28)),
          windKmh: Math.round(Number(data.current.wind_speed_10m ?? 10)),
          condition: decoded.condition,
          weatherType: decoded.weatherType,
        });
      })
      .catch(() => {
        if (!cancelled) setWeatherPreview(null);
      })
      .finally(() => {
        if (!cancelled) setWeatherLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedPlace.lat, selectedPlace.lng]);

  const handleFallbackSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = fallbackQuery.trim();
    if (!q) return;
    setNominatimLoading(true);
    setNominatimError(null);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?countrycodes=in&format=json&limit=6&q=${encodeURIComponent(q)}`,
      );
      if (!res.ok) throw new Error('Search unavailable');
      const items = (await res.json()) as NominatimResult[];
      setNominatimResults(items);
      if (items.length === 0) {
        setNominatimError('Koi Indian village/city nahi mila — spelling check karein.');
      }
    } catch {
      setNominatimError('Search abhi respond nahi kar raha — niche real presets try karein.');
    } finally {
      setNominatimLoading(false);
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      {/* Main Real-World India Viewport */}
      <div className="relative flex min-h-[340px] flex-1 flex-col overflow-hidden bg-[#071526]">
        {mapsApiKey ? (
          <APIProvider
            apiKey={mapsApiKey}
            version="alpha"
            region="IN"
            language="en"
          >
            <GoogleMapsExplorerInner
              selectedPlace={selectedPlace}
              onSelectPlace={setSelectedPlace}
            />
          </APIProvider>
        ) : (
          /* Keyless Safe Mode: Real India Coordinates + OSM Search + Live Weather + IST Sync */
          <div className="flex flex-1 flex-col justify-between overflow-y-auto p-4 sm:p-5">
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-[#fbbf24]/45 bg-[#1e1b11]/85 p-3.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#fde047]">
                    <KeyRound className="h-4 w-4 shrink-0" />
                    <span>Google Maps Satellite / 3D Earth / Street View Ready</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#e2e8f0]/85">
                    Abhi <code className="rounded bg-black/40 px-1 text-[#67e8f9]">VITE_GOOGLE_MAPS_API_KEY</code> set nahi hai. Real Indian Satellite, 3D Earth aur Street View chalane ke liye AI Studio ke Google Maps Settings panel me key enable karein ya Vercel Environment Variables me <code className="rounded bg-black/40 px-1 text-[#67e8f9]">VITE_GOOGLE_MAPS_API_KEY</code> add karein.
                  </p>
                </div>
              </div>

              {/* Free Real India Village / City Search via OpenStreetMap Nominatim */}
              <form onSubmit={handleFallbackSearch} className="flex flex-wrap gap-2">
                <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-white/15 bg-[#0b101a] px-3 py-2">
                  <Search className="h-4 w-4 text-[#22d3ee]" />
                  <input
                    type="text"
                    value={fallbackQuery}
                    onChange={(e) => setFallbackQuery(e.target.value)}
                    placeholder="Kisi bhi asli Indian village, tehsil, ya city ka naam likhein..."
                    className="w-full bg-transparent text-xs text-[#f8fafc] placeholder:text-[#64748b] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={nominatimLoading}
                  className="flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#22d3ee] px-4 text-xs font-extrabold text-[#0b101a] hover:bg-[#67e8f9] disabled:opacity-60"
                >
                  {nominatimLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Globe2 className="h-3.5 w-3.5" />
                  )}
                  <span>Search Real India</span>
                </button>
              </form>

              {nominatimError && (
                <p className="text-xs font-medium text-[#fda4af]">{nominatimError}</p>
              )}

              {nominatimResults.length > 0 && (
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {nominatimResults.map((item) => {
                    const shortName = item.display_name.split(',')[0] || item.display_name;
                    const latNum = Number(item.lat);
                    const lngNum = Number(item.lon);
                    const isVill = isLikelyVillageLabel(item.display_name) || item.type === 'village';
                    return (
                      <button
                        key={item.place_id}
                        type="button"
                        onClick={() =>
                          setSelectedPlace({
                            name: shortName,
                            subtitle: item.display_name,
                            lat: latNum,
                            lng: lngNum,
                            isVillage: isVill,
                          })
                        }
                        className="flex cursor-pointer items-start gap-2 rounded-xl border border-white/10 bg-[#0b101a]/90 p-2.5 text-left hover:border-[#22d3ee]"
                      >
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f97316]" />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-[#f8fafc]">{shortName}</div>
                          <div className="line-clamp-2 text-[10px] text-[#94a3b8]">
                            {item.display_name}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Curated Real Villages & Cities Quick Grid */}
              <div>
                <div className="mb-2 text-[11px] font-bold tracking-wider text-[#94a3b8] uppercase">
                  Real Indian Villages &amp; Iconic Cities (Live GPS + Weather Sync)
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {REAL_INDIA_PRESETS.map((preset) => {
                    const active =
                      Math.abs(selectedPlace.lat - preset.lat) < 0.01 &&
                      Math.abs(selectedPlace.lng - preset.lng) < 0.01;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          setSelectedPlace({
                            name: preset.name,
                            subtitle: preset.subtitle,
                            lat: preset.lat,
                            lng: preset.lng,
                            isVillage: preset.category === 'village',
                          })
                        }
                        className={`flex cursor-pointer flex-col rounded-xl border p-2.5 text-left transition-colors ${
                          active
                            ? 'border-[#f97316] bg-[#f97316]/15'
                            : 'border-white/10 bg-[#0b101a]/85 hover:border-[#22d3ee]/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="truncate text-xs font-bold text-[#f8fafc]">
                            {preset.name}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                              preset.category === 'village'
                                ? 'bg-[#84cc16]/20 text-[#bef264]'
                                : 'bg-[#22d3ee]/20 text-[#67e8f9]'
                            }`}
                          >
                            {preset.category === 'village' ? 'Gaon' : 'Landmark'}
                          </span>
                        </div>
                        <span className="mt-0.5 truncate text-[10px] text-[#94a3b8]">
                          {preset.subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Selected Place Floating Telemetry & Sync Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#0b101a]/96 px-4 py-2.5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="truncate font-display text-sm font-bold text-[#f8fafc]">
                {selectedPlace.name}
              </span>
              <span className="rounded bg-[#141c2b] px-1.5 py-0.5 font-mono-num text-[10px] text-[#22d3ee]">
                {selectedPlace.lat.toFixed(3)}°N, {selectedPlace.lng.toFixed(3)}°E
              </span>
              {weatherLoading ? (
                <span className="flex items-center gap-1 text-[10px] text-[#94a3b8]">
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  Weather...
                </span>
              ) : weatherPreview ? (
                <span className="flex items-center gap-1.5 rounded bg-[#0f172a] px-2 py-0.5 text-[10px] font-semibold text-[#fde047]">
                  {weatherPreview.weatherType === 'clear' ? (
                    <Sun className="h-3 w-3 text-[#facc15]" />
                  ) : (
                    <CloudRain className="h-3 w-3 text-[#38bdf8]" />
                  )}
                  {weatherPreview.tempC}°C · {weatherPreview.condition}
                  <Wind className="ml-1 h-3 w-3 text-[#94a3b8]" />
                  {weatherPreview.windKmh} km/h
                </span>
              ) : null}
            </div>
            <p className="mt-0.5 truncate text-[11px] text-[#94a3b8]">
              {selectedPlace.subtitle} · Live India Time: <span className="font-mono-num text-[#34d399]">{hud.istTimeFormatted} IST</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleRealIndiaSync}
              className={`flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold transition-colors ${
                hud.realIndiaSync
                  ? 'border-[#10b981] bg-[#10b981]/20 text-[#6ee7b7]'
                  : 'border-white/15 bg-[#141c2b] text-[#cbd5e1] hover:text-white'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>IST {hud.realIndiaSync ? 'LIVE' : 'OFF'}</span>
            </button>
            <button
              type="button"
              onClick={() => onSyncAndTeleport(selectedPlace)}
              className="flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-white/20 bg-[#141c2b] px-3 text-xs font-bold text-[#e2e8f0] hover:border-[#fb923c]"
            >
              <Plane className="h-3.5 w-3.5 text-[#fb923c]" />
              <span>State Hub</span>
            </button>
            <button
              type="button"
              onClick={() => onDriveInsidePlace(selectedPlace)}
              className="flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#22c55e] px-3.5 text-xs font-extrabold text-[#052e16] shadow-lg hover:bg-[#4ade80]"
            >
              <Car className="h-4 w-4" />
              <span>Drive Inside Real GPS 3D</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right Sidebar Presets (visible when Google Maps active so user can hop real Indian villages & landmarks fast) */}
      {mapsApiKey && (
        <div className="flex max-h-[230px] w-full flex-col border-t border-white/10 bg-[#0b101a] lg:max-h-none lg:w-76 lg:border-t-0 lg:border-l">
          <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2.5">
            <span className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#22d3ee] uppercase">
              <Globe2 className="h-3.5 w-3.5" />
              Real India Jumps
            </span>
            <span className="font-mono-num text-[11px] text-[#94a3b8]">
              {REAL_INDIA_PRESETS.length} spots
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            <div className="grid grid-cols-1 gap-1.5">
              {REAL_INDIA_PRESETS.map((preset) => {
                const active =
                  Math.abs(selectedPlace.lat - preset.lat) < 0.01 &&
                  Math.abs(selectedPlace.lng - preset.lng) < 0.01;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      setSelectedPlace({
                        name: preset.name,
                        subtitle: preset.subtitle,
                        lat: preset.lat,
                        lng: preset.lng,
                        isVillage: preset.category === 'village',
                      })
                    }
                    className={`flex min-h-[40px] cursor-pointer flex-col justify-center rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                      active
                        ? 'border-[#f97316] bg-[#f97316]/15 text-[#fff7ed]'
                        : 'border-white/10 bg-[#141c2b] text-[#e2e8f0] hover:border-[#22d3ee]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="truncate text-xs font-semibold">{preset.name}</span>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                          preset.category === 'village'
                            ? 'bg-[#84cc16]/20 text-[#bef264]'
                            : 'bg-[#22d3ee]/20 text-[#67e8f9]'
                        }`}
                      >
                        {preset.category === 'village' ? 'Gaon' : 'City'}
                      </span>
                    </div>
                    <span className="truncate text-[10px] text-[#94a3b8]">{preset.subtitle}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
