import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BusFront, Pause, Play, MapPinned, ArrowUp, ArrowDown, ArrowRight, ArrowDownLeft, Info, HelpCircle } from 'lucide-react';
import L from 'leaflet';

// Coordinates for Coasters Tavern (1 Daniels Road, Redwood, Christchurch, New Zealand)
const COASTERS_LAT = -43.4799;
const COASTERS_LNG = 172.6103;

interface BusStop {
  id: string;
  name: string;
  lat: number;
  lng: number;
  Icon: React.ComponentType<any>;
  description: string;
}

const BUS_STOPS: BusStop[] = [
  { 
    id: '15319', 
    name: 'South - To City', 
    lat: -43.4815, 
    lng: 172.6102, 
    Icon: ArrowDown,
    description: 'Main North Rd near Redwood Club. Direct link to Christchurch Central City (Bus Route 1).'
  },
  { 
    id: '13347', 
    name: 'North - To Belfast', 
    lat: -43.4785, 
    lng: 172.6103, 
    Icon: ArrowUp,
    description: 'Main North Rd near Prestons Rd. Heads north towards Belfast, Spencerville and Kaiapoi.'
  },
  { 
    id: '29195', 
    name: 'East - To Farquhars Rd', 
    lat: -43.4855, 
    lng: 172.6135, 
    Icon: ArrowRight,
    description: 'Farquhars Rd near Main North Rd. Local links heading east into Redwood residential blocks.'
  },
  { 
    id: '29900', 
    name: 'South - To City', 
    lat: -43.4831, 
    lng: 172.6215, 
    Icon: ArrowDownLeft,
    description: 'Grimseys Rd near Tuckers Rd. Southbound route connecting local neighborhoods towards city.'
  }
];

const SLIDES = BUS_STOPS.map(stop => ({
  type: 'bus',
  id: `bus-${stop.id}`,
  title: `METRO BUS: STOP #${stop.id}`,
  subtitle: stop.name,
  stop
}));

const SLIDE_DURATION = 15000;

export default function App() {
  const [time, setTime] = useState(new Date());
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [mapStyle, setMapStyle] = useState<'street' | 'satellite' | 'dark'>('dark');

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % SLIDES.length);
    }, SLIDE_DURATION);
    return () => clearInterval(timer);
  }, [isPaused]);

  const activeStop = SLIDES[currentSlideIndex].stop;
  const colonVisible = time.getSeconds() % 2 === 0;

  return (
    <div className="relative w-full h-screen overflow-hidden font-sans bg-[#0c0c0e] text-zinc-50 selection:bg-rose-500/30">
      
      {/* 100% Free, Real Open-Source Interactive Map with No API Keys Required */}
      <div className="absolute inset-0 z-0">
        <FreeLeafletMap 
          activeStop={activeStop}
          mapStyle={mapStyle}
          onSelectStop={(index) => {
            setCurrentSlideIndex(index);
            setIsPaused(true);
          }}
        />
      </div>

      {/* Main Panel Content Overlay (Slides) */}
      <main className="absolute inset-0 z-10 pointer-events-none">
        <AnimatePresence mode="wait">
          <motion.div
             key={currentSlideIndex}
             initial={{ opacity: 0, x: 20, scale: 0.99 }}
             animate={{ opacity: 1, x: 0, scale: 1 }}
             exit={{ opacity: 0, x: -20, scale: 0.99 }}
             transition={{ type: "spring", stiffness: 120, damping: 20, mass: 0.8 }}
             className="w-full h-full"
          >
             <BusOverlay stop={activeStop} />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Modern Clock & App Title */}
      <div className="absolute top-6 left-6 z-20 pointer-events-auto">
        <div className="bg-zinc-950/90 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex flex-col gap-2.5 shadow-2xl">
          <div className="flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
             <h1 className="text-[10px] font-black tracking-[0.2em] text-white/60 uppercase leading-none">REDWOOD TRANSPORT LIVE</h1>
          </div>
          <div className="flex items-baseline gap-4">
            <div className="text-3xl font-black tabular-nums tracking-tighter text-white leading-none flex items-center">
              <span>{time.getHours().toString().padStart(2, '0')}</span>
              <span className={`inline-block w-[10px] text-center transition-opacity duration-300 ${colonVisible ? 'opacity-100' : 'opacity-20'}`}>:</span>
              <span>{time.getMinutes().toString().padStart(2, '0')}</span>
            </div>
            <div className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider leading-tight">
              {time.toLocaleDateString('en-NZ', { weekday: 'short' })}<br/>
              {time.toLocaleDateString('en-NZ', { month: 'short', day: 'numeric' })}
            </div>
          </div>
        </div>
      </div>

      {/* Compact Leaflet Map Style Toggle (100% Free Layers) */}
      <div className="absolute top-28 left-6 z-20 pointer-events-auto">
        <div className="bg-zinc-950/90 backdrop-blur-xl border border-white/10 rounded-xl p-1 flex items-center gap-1 shadow-xl">
          <span className="text-[9px] font-mono font-bold text-zinc-500 uppercase px-2">MAP:</span>
          {[
            { id: 'street', label: 'Street' },
            { id: 'satellite', label: 'Satellite' },
            { id: 'dark', label: 'Dark Matter' }
          ].map(style => (
            <button
              key={style.id}
              onClick={() => setMapStyle(style.id as any)}
              className={`text-[9px] font-bold tracking-wider uppercase px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                mapStyle === style.id
                  ? 'bg-zinc-100 text-zinc-950 font-extrabold shadow'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {style.label}
            </button>
          ))}
        </div>
      </div>

      {/* Modern, Seamless Bottom Deck */}
      <div 
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 max-w-[90vw] overflow-x-auto whitespace-nowrap pointer-events-auto"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <style dangerouslySetInnerHTML={{__html: `::-webkit-scrollbar { display: none; }`}} />
        <div className="bg-zinc-950/95 backdrop-blur-2xl border border-white/10 rounded-full p-2 flex items-center shadow-2xl w-max">
          
          {/* Pause / Play rotation timeline */}
          <button 
            onClick={() => setIsPaused(!isPaused)} 
            className="w-10 h-10 flex items-center justify-center bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-full transition-all focus:outline-none focus:ring-1 focus:ring-white/30 mx-1 shrink-0 cursor-pointer"
            title={isPaused ? "Resume auto rotation" : "Pause auto rotation"}
          >
            {isPaused ? <Play size={15} className="ml-0.5 text-white/80" /> : <Pause size={15} className="text-white/80" />}
          </button>
          
          <div className="w-px h-6 bg-white/10 mx-1.5 shrink-0" />

          {/* Quick Nav Bus Stops Carousel Buttons */}
          <div className="flex items-center gap-1.5 px-0.5">
            {BUS_STOPS.map((stop, index) => {
              const isActive = activeStop.id === stop.id;
              
              return (
                <div 
                  key={stop.id} 
                  className={`relative flex items-center gap-2.5 px-6 py-3 rounded-full transition-all duration-300 cursor-pointer shrink-0 ${
                    isActive 
                      ? 'bg-zinc-100 text-zinc-950 font-black shadow-lg scale-102 z-10' 
                      : 'bg-transparent hover:bg-white/5 text-zinc-400 hover:text-white'
                  }`}
                  onClick={() => {
                    setCurrentSlideIndex(index);
                    setIsPaused(true); 
                  }}
                >
                  {isActive && !isPaused && (
                    <motion.div 
                        key={stop.id + "-progress"}
                        initial={{ width: 0 }}
                        animate={{ width: '100%' }}
                        transition={{ duration: SLIDE_DURATION / 1000, ease: 'linear' }}
                        className="absolute bottom-0 left-0 h-0.5 bg-red-500"
                    />
                  )}
                  
                  <div className="flex items-center gap-1">
                    <BusFront size={14} className={isActive ? 'text-zinc-950' : 'text-zinc-500'} />
                  </div>

                  <span className="text-[10px] font-bold tracking-widest uppercase">
                    Stop #{stop.id}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ------ Leaflet Interactive Map Component (No API Key Required!) ------

interface FreeLeafletMapProps {
  activeStop: BusStop;
  mapStyle: 'street' | 'satellite' | 'dark';
  onSelectStop: (index: number) => void;
}

function FreeLeafletMap({ activeStop, mapStyle, onSelectStop }: FreeLeafletMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.FeatureGroup | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  // 1. Initialize Map once
  useEffect(() => {
    if (!containerRef.current) return;

    const map = L.map(containerRef.current, {
      center: [COASTERS_LAT, COASTERS_LNG],
      zoom: 16,
      zoomControl: false,
      attributionControl: false,
    });

    markersGroupRef.current = L.featureGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // 2. Synchronize dynamic high-fidelity Tile Layers (100% Free with zero API Keys needed)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      tileLayerRef.current.remove();
    }

    let url = '';
    let attribution = '';

    if (mapStyle === 'dark') {
      url = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
      attribution = '&copy; CartoDB';
    } else if (mapStyle === 'satellite') {
      // High res satellite imagery provided by ESRI ArcGIS Server
      url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      attribution = '&copy; Esri World Imagery';
    } else {
      url = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
      attribution = '&copy; OpenStreetMap';
    }

    tileLayerRef.current = L.tileLayer(url, {
      maxZoom: 19,
      attribution
    }).addTo(map);

  }, [mapStyle]);

  // 3. Keep Coasters Tavern and active Stop beautifully visible and centered
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersGroupRef.current;
    if (!map || !markersGroup) return;

    // We build bounds enclosing both Coasters Tavern and the active Stop,
    // offsetting the bounds nicely for the side infobox on desktop screens
    const coasterLatLng = L.latLng(COASTERS_LAT, COASTERS_LNG);
    const stopLatLng = L.latLng(activeStop.lat, activeStop.lng);
    const bounds = L.latLngBounds([coasterLatLng, stopLatLng]);

    const isDesktop = window.innerWidth > 1024;
    map.fitBounds(bounds, {
      paddingBottomRight: isDesktop ? [420, 100] : [20, 140],
      paddingTopLeft: isDesktop ? [100, 100] : [20, 40],
      maxZoom: 16,
      animate: true,
      duration: 1.2,
    });

    // Clear old lines/icons
    markersGroup.clearLayers();

    // Line connect (Animated indicator trail)
    L.polyline([[COASTERS_LAT, COASTERS_LNG], [activeStop.lat, activeStop.lng]], {
      color: '#f43f5e',
      weight: 3.5,
      opacity: 0.9,
      className: 'animate-route-line'
    }).addTo(markersGroup);

    // Render other inactive connection guides for user visualization
    BUS_STOPS.forEach(stop => {
      if (stop.id !== activeStop.id) {
        L.polyline([[COASTERS_LAT, COASTERS_LNG], [stop.lat, stop.lng]], {
          color: '#ffffff',
          weight: 1.5,
          opacity: 0.3,
          className: 'inactive-route-line'
        }).addTo(markersGroup);
      }
    });

    // --- Create Coasters Tavern Anchor Custom Icon Marker ---
    const coastersIcon = L.divIcon({
      html: `
        <div class="relative flex flex-col items-center">
           <div class="px-2.5 py-0.5 rounded text-[8px] font-bold border border-emerald-500/30 bg-emerald-500/90 text-emerald-950 font-mono tracking-wider shadow whitespace-nowrap mb-1">
              COASTERS TAVERN (VENUE)
           </div>
           <div class="w-8 h-8 rounded-full bg-emerald-400 border-2 border-white flex items-center justify-center shadow-lg relative">
              <svg class="text-emerald-950 w-4 h-4 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
              <div class="absolute -inset-1.5 rounded-full border border-emerald-400/50 animate-pulse pointer-events-none"></div>
           </div>
        </div>
      `,
      className: '',
      iconSize: [120, 80],
      iconAnchor: [60, 75]
    });
    L.marker([COASTERS_LAT, COASTERS_LNG], { icon: coastersIcon }).addTo(markersGroup);

    // --- Create Bus Stop Markers ---
    BUS_STOPS.forEach((stop, index) => {
      const isActive = activeStop.id === stop.id;

      const stopIcon = L.divIcon({
        html: `
          <div class="relative flex flex-col items-center cursor-pointer group">
             <div class="px-2 py-0.5 rounded text-[8px] font-bold border transition-all duration-300 flex items-center gap-1 whitespace-nowrap mb-1 ${
               isActive
                 ? 'bg-rose-500 border-rose-400 text-white font-black scale-105 shadow-[0_4px_10px_rgba(244,63,94,0.35)]'
                 : 'bg-zinc-950 border-white/10 text-zinc-300'
             }">
                <span>STOP #${stop.id}</span>
             </div>
             <div class="w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300 relative border ${
               isActive
                 ? 'bg-rose-600 border-white text-white scale-110 shadow-lg'
                 : 'bg-zinc-900 border-white/10 text-zinc-300 group-hover:text-white group-hover:border-white/30'
             }">
                ${getStopIconSvg(stop.id)}
                ${isActive ? '<div class="absolute -inset-1 rounded-full border border-rose-500/40 animate-ping pointer-events-none"></div>' : ''}
             </div>
          </div>
        `,
        className: '',
        iconSize: [100, 60],
        iconAnchor: [50, 55]
      });

      const marker = L.marker([stop.lat, stop.lng], { icon: stopIcon }).addTo(markersGroup);
      marker.on('click', () => {
        onSelectStop(index);
      });
    });

  }, [activeStop, onSelectStop]);

  return <div ref={containerRef} className="w-full h-full" />;
}

// ------ Micro Svg Renderer for Leaflet Icons ------

function getStopIconSvg(stopId: string): string {
  switch (stopId) {
    case '15319': // South (ArrowDown)
      return `<svg class="w-3.5 h-3.5 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg>`;
    case '13347': // North (ArrowUp)
      return `<svg class="w-3.5 h-3.5 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>`;
    case '29195': // East (ArrowRight)
      return `<svg class="w-3.5 h-3.5 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`;
    case '29900': // South - West (ArrowDownLeft)
      return `<svg class="w-3.5 h-3.5 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="17" y1="7" x2="7" y2="17"></line><polyline points="17 17 7 17 7 7"></polyline></svg>`;
    default:
      return `<svg class="w-3.5 h-3.5 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"></circle></svg>`;
  }
}

// ------ Simplified Overlay Component containing Live Feed ------

function BusOverlay({ stop }: { stop: BusStop }) {
  const [direction, destination] = stop.name.includes(' - ') 
    ? stop.name.split(' - ') 
    : [stop.name, ''];

  return (
    <div className="absolute right-6 top-6 bottom-28 w-[380px] bg-zinc-950/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.85)] overflow-hidden pointer-events-auto flex flex-col">
       
       {/* Simplified Info Box Header */}
       <div className="px-5 py-4 border-b border-white/5 bg-zinc-950 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
             <div className="flex items-center gap-1.5 mb-1">
                <span className="text-[10px] font-mono font-bold text-rose-500 tracking-wider">STOP #{stop.id}</span>
                <span className="text-[9px] text-zinc-500 select-none">•</span>
                <span className="text-[9px] font-mono text-zinc-400 capitalize">Redwood District</span>
             </div>
             
             <h2 className="text-xl font-bold tracking-tight text-white uppercase leading-none truncate">
                {direction}
             </h2>
             {destination && (
               <p className="text-[13px] font-semibold text-rose-400/90 mt-1 uppercase tracking-tight truncate">
                  {destination}
               </p>
             )}
          </div>
          
          <div className="bg-white/5 border border-white/10 text-white p-2.5 rounded-xl flex-shrink-0">
             {React.createElement(stop.Icon, { size: 16, className: 'stroke-[2.5]' })}
          </div>
       </div>

       {/* Simplified Description Banner */}
       <div className="px-5 py-3 bg-[#111113] border-b border-white/5 flex gap-2 items-start shrink-0">
          <Info size={14} className="text-rose-400 shrink-0 mt-0.5" />
          <p className="text-[11px] text-zinc-400 leading-normal select-none">
             {stop.description}
          </p>
       </div>

       {/* Real timetabled/live arrivals iframe with elegant dark theme filters */}
       <div className="relative flex-1 bg-zinc-950 w-full overflow-hidden">
          <iframe
            src={`https://go.metroinfo.co.nz/mtbp/en-gb/arrivals/stop/Metro%20Canterbury:${stop.id}`}
            title={`Metro Canterbury Live Arrivals ${stop.id}`}
            className="absolute border-none pointer-events-none"
            style={{
              width: '440px', 
              height: '750px', 
              top: '-185px',  
              left: '-15px',  
              transformOrigin: 'top left',
              transform: 'scale(0.86)', 
              filter: 'invert(1) hue-rotate(180deg) grayscale(15%) contrast(150%) brightness(0.95)',
            }}
          />
       </div>

       {/* Compact Status Indicator Bar */}
       <div className="px-4 py-2.5 bg-black border-t border-white/5 flex items-center justify-between text-[10px] text-zinc-500 select-none shrink-0 font-mono">
          <span className="flex items-center gap-1.5">
             <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
             REAL-TIME FEED CONNECTED
          </span>
          <span className="tracking-widest">METRO_CANTERBURY</span>
       </div>
    </div>
  );
}
