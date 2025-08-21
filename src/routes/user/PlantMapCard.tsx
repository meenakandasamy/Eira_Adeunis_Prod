import { createFileRoute } from '@tanstack/react-router';
import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/leaflet.markercluster.js';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import { useQuery } from '@tanstack/react-query';
import { dashboardService, SiteQuery } from '@/integrations/Services/dashboardService';
import { Card, CardContent } from '@/components/ui/card';

const colorList = [
  '#FF4D4D', '#4DA6FF', '#A64DFF', '#4DFF88', '#FFD24D',
  '#FF4DB8', '#4DFFF2', '#B84DFF', '#FF944D', '#4D6BFF',
];

const getColorByIndex = (index: number) => colorList[index % colorList.length];

const getColoredPinSVG = (color: string) => `
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="40" viewBox="0 0 24 48">
    <circle cx="12" cy="12" r="10" fill="${color}" />
    <circle cx="12" cy="12" r="4" fill="white" />
    <rect x="11" y="20" width="2" height="24" fill="#333" rx="1"/>
  </svg>
`;

// Main route
export const Route = createFileRoute('/user/PlantMapCard')({
  component: PlantMapCardPage,
});

export function PlantMapCardPage() {
  return (
    <div className="p-4 h-full">
      <Card className="rounded-lg shadow h-full flex flex-col">
        <CardContent className="p-0 h-full flex flex-col">
          {/* Map fills entire card dynamically */}
          <div className="w-full h-full flex-1">
            <PlantMap />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function PlantMap() {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const userId = sessionStorage.getItem('userId') ?? '3';

  const { data: blockSiteData } = useQuery({
    queryKey: [SiteQuery.GET_SITE_LIST_MAP, userId],
    queryFn: () => dashboardService.FetchMapSiteListByUserId(userId),
  });

  useEffect(() => {
    if (!mapRef.current || leafletMapRef.current) return;

    // ✅ Create map with single-world settings
    leafletMapRef.current = L.map(mapRef.current, {
      worldCopyJump: false,
      maxBounds: [
        [-90, -180], // Southwest
        [90, 180],   // Northeast
      ],
      maxBoundsViscosity: 1.0, // Prevents dragging outside
      minZoom: 2,              // Prevent zooming too far out
      zoomSnap: 0.25,          // Smooth zoom
    }).setView([23.5, 78.0], 5);

    // ✅ Add tile layer without repeating tiles
    L.tileLayer(
      `https://api.maptiler.com/maps/streets/{z}/{x}/{y}.png?key=ENa7J9xQprmlxh64Flmt`,
      {
        attribution: '&copy; <a href="https://www.maptiler.com/">MapTiler</a>',
        noWrap: true, // ✅ prevents repeating world
      }
    ).addTo(leafletMapRef.current);

    // Handle resize
    const handleResize = () => {
      leafletMapRef.current?.invalidateSize();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      leafletMapRef.current?.remove();
      leafletMapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!leafletMapRef.current || !blockSiteData) return;

    const map = leafletMapRef.current;

    // Clear old markers
    map.eachLayer(layer => {
      if ((layer as any).options && (layer as any).options.pane === 'markerPane') {
        map.removeLayer(layer);
      }
    });

    // Marker cluster group
    const markers = (L as any).markerClusterGroup();

    blockSiteData.forEach((site: any, index: number) => {
      if (!site.latitude || !site.longitude) return;

      const icon = L.divIcon({
        html: getColoredPinSVG(getColorByIndex(index)),
        className: '',
        iconSize: [24, 40],
        iconAnchor: [12, 40],
      });

      const marker = L.marker([site.latitude, site.longitude], { icon })
        .bindPopup(`<div class="p-2 font-semibold">${site.siteName}</div>`);

      markers.addLayer(marker);
    });

    map.addLayer(markers);
    if (markers.getLayers().length > 0) {
      map.fitBounds(markers.getBounds(), { padding: [50, 50] });
    }
  }, [blockSiteData]);

  return (
    <div
      ref={mapRef}
      className="w-full h-full flex-1 rounded-lg shadow border"
      style={{ minHeight: '900px' }}
    />
  );
}

export default PlantMap;
