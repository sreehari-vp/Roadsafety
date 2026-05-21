import React, { useEffect, useRef, useState, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useStore } from '../store/useStore';
import { Calendar, Tag, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Fix default marker icon asset paths in Leaflet
delete L.Icon.Default.prototype._getIconUrl;

const VELACHERY_CENTER = [12.9802, 80.2223];

// Helper component to programmatically pan/zoom map when activeMarker changes
function MapRecenter({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (coords) {
      map.setView(coords, 16, { animate: true, duration: 1.0 });
    }
  }, [coords, map]);
  return null;
}

export default function InteractiveMap() {
  const { theme, complaints, activeMarker, setActiveMarker } = useStore();
  const mapRef = useRef(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Compute a slight offset for markers with identical coordinates
  const getOffsetPosition = (lat, lng, idx) => {
    // Offset cycles to avoid overlap; small enough not to misplace on map
    const offset = 0.00005 * (idx % 5);
    return [lat + offset, lng + offset];
  };

  // Helper to compute filtered complaints and displayed road names
  const getFilteredComplaints = () => {
    return complaints.filter((c) => {
      const matchesSearch = searchTerm
        ? c.road_name.toLowerCase().includes(searchTerm.toLowerCase())
        : true;
      const notMainRoad = !c.road_name.toLowerCase().includes('velachery main road');
      return matchesSearch && notMainRoad && c.latitude && c.longitude;
    });
  };

  const displayedRoads = useMemo(() => getFilteredComplaints().map(c => c.road_name), [complaints, searchTerm]);

  // Helper to trigger map size invalidation on resize/sliding chatbot
  useEffect(() => {
    const timer = setTimeout(() => {
      if (mapRef.current) {
        mapRef.current.invalidateSize();
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [activeMarker]);

  // Create a custom HTML/CSS pulsing marker icon for Leaflet based on status
  const createPulsingMarker = (status) => {
    let pulseColorClass = '';
    let bgColor = '';
    
    if (status === 'RED') {
      pulseColorClass = 'marker-pulse-red';
      bgColor = '#EF4444'; // Red
    } else if (status === 'YELLOW') {
      pulseColorClass = 'marker-pulse-yellow';
      bgColor = '#F59E0B'; // Yellow
    } else {
      pulseColorClass = 'marker-pulse-green';
      bgColor = '#10B981'; // Green
    }

    return L.divIcon({
      className: 'custom-div-icon',
      html: `
        <div style="position: relative; width: 18px; height: 18px;">
          <div class="${pulseColorClass}" style="
            position: absolute;
            width: 100%;
            height: 100%;
            border-radius: 50%;
            background-color: ${bgColor};
            opacity: 0.8;
          "></div>
          <div style="
            position: absolute;
            top: 3px;
            left: 3px;
            width: 12px;
            height: 12px;
            border-radius: 50%;
            background-color: white;
            border: 2px solid ${bgColor};
            box-shadow: 0 1px 3px rgba(0,0,0,0.4);
            z-index: 10;
          "></div>
        </div>
      `,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
      popupAnchor: [0, -10]
    });
  };

  const getStatusBadge = (status) => {
    if (status === 'RED') return <span className="bg-red-500/15 border border-red-500/20 text-red-500 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Raised</span>;
    if (status === 'YELLOW') return <span className="bg-amber-500/15 border border-amber-500/20 text-amber-500 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">In Progress</span>;
    return <span className="bg-emerald-500/15 border border-emerald-500/20 text-emerald-500 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Resolved</span>;
  };

  const getSeverityBadge = (sev) => {
    const sevMap = {
      'LOW': 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
      'MEDIUM': 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
      'HIGH': 'bg-orange-500/10 text-orange-400 border border-orange-500/20',
      'CRITICAL': 'bg-red-500/10 text-red-400 border border-red-500/30 animate-pulse'
    };
    return <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${sevMap[sev] || sevMap['MEDIUM']}`}>{sev}</span>;
  };

  // Map tile styling based on current dark/light theme
  const mapTileUrl = theme === 'dark' 
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

  const mapAttribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

  return (
    <div className="custom-map-container h-full w-full relative">
      {/* Road Search Input */}
      <div className="absolute top-4 left-4 z-20 bg-white/80 dark:bg-gray-800/80 rounded-md p-2 shadow-md">
        <input
          type="text"
          placeholder="Search road..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="px-2 py-1 rounded border focus:outline-none text-sm"
        />
      </div>
      <MapContainer
        center={VELACHERY_CENTER}
        zoom={14}
        scrollWheelZoom={true}
        className="h-full w-full z-10"
        ref={mapRef}
      >
        <TileLayer
          attribution={mapAttribution}
          url={mapTileUrl}
        />
        
         {(() => {
           const filtered = getFilteredComplaints();

           if (searchTerm && filtered.length === 0) {
             return (
               <div className="absolute inset-0 flex items-center justify-center bg-white/70 dark:bg-gray-900/70 z-10">
                 <span className="text-lg font-semibold text-gray-800 dark:text-gray-200">Road not found</span>
               </div>
             );
           }

           return filtered.map((complaint, idx) => (
             <Marker
               key={complaint.id}
               position={getOffsetPosition(complaint.latitude, complaint.longitude, idx)}
               icon={createPulsingMarker(complaint.status)}
               eventHandlers={{
                 click: () => setActiveMarker(complaint),
               }}
             >
               <Popup className="custom-leaflet-popup">
                 <div className={`p-1.5 w-64 text-sm font-sans ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>
                   {/* Category & Status */}
                   <div className="flex items-center justify-between mb-3.5 gap-2 border-b border-dark-border/20 pb-2">
                     <div className="flex items-center gap-1.5 font-bold">
                       <Tag size={13} className="text-emerald-500" />
                       <span>{complaint.complaint_type}</span>
                     </div>
                     {getStatusBadge(complaint.status)}
                   </div>

                   {/* Title */}
                   <h4 className="font-bold text-sm mb-2 leading-tight tracking-tight">
                     {complaint.title}
                   </h4>

                   {/* Road Name */}
                   <p className={`text-xs mb-3 font-semibold ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
                     📍 {complaint.road_name}
                   </p>

                   <div className="flex items-center justify-between gap-2 mt-4 pt-2.5 border-t border-dark-border/20">
                     <div className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
                       <Clock size={12} />
                       <span>{new Date(complaint.created_at).toLocaleDateString()}</span>
                     </div>
                     {getSeverityBadge(complaint.severity)}
                   </div>
                 </div>
               </Popup>
             </Marker>
           ));
         })()}

        {activeMarker && (
          <MapRecenter coords={[activeMarker.latitude, activeMarker.longitude]} />
        )}
      </MapContainer>

      {/* List of displayed road names */}
      <div className="mt-2 p-2 bg-white/80 dark:bg-gray-800/80 rounded-md shadow-inner max-h-32 overflow-y-auto">
        <h4 className="font-semibold mb-1">Displayed Roads:</h4>
        <ul className="list-disc list-inside text-sm">
          {displayedRoads.map((road, idx) => (
            <li key={idx}>{road}</li>
          ))}
        </ul>
      </div>

      {/* Quick Map floating details panel if active marker is set */}
      {activeMarker && (
        <div className={`absolute bottom-4 left-4 right-4 md:right-auto md:w-96 p-4 rounded-xl border z-20 shadow-premium glass-panel text-white animate-slideInUp`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-2.5 py-1 rounded-full">
              Marker Active Info
            </span>
            <button 
              onClick={() => setActiveMarker(null)} 
              className="text-xs hover:text-red-400 font-bold border border-white/10 hover:border-red-400/20 px-2 py-0.5 rounded-lg bg-white/5"
            >
              Close
            </button>
          </div>
          
          <h4 className="font-bold text-sm leading-snug mb-1.5">{activeMarker.title}</h4>
          <p className="text-xs text-emerald-400 font-semibold mb-2">📍 {activeMarker.road_name}</p>
          
          {activeMarker.description && (
            <p className="text-xs text-slate-300 line-clamp-3 mb-3 bg-dark-bg/40 p-2 rounded-lg border border-dark-border/20 font-medium">
              "{activeMarker.description}"
            </p>
          )}

          {activeMarker.ai_summary && (
            <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-2.5 text-[11px] text-emerald-300 font-semibold leading-relaxed">
              <span className="font-bold block text-emerald-500 text-[10px] tracking-wider uppercase mb-1">AI Smart Summary:</span>
              "{activeMarker.ai_summary}"
            </div>
          )}
        </div>
      )}
    </div>
  );
}
