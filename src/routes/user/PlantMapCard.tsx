import { createFileRoute, useRouter } from '@tanstack/react-router';
import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/leaflet.markercluster.js';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import { useQuery } from '@tanstack/react-query';
import { dashboardService, SiteQuery } from '@/integrations/Services/dashboardService';
import { Card, CardContent } from '@/components/ui/card';

// ✅ Status-based colors
const statusColors: Record<string, string> = {
  active: '#4CAF50',   // green
  offline: '#9E9E9E',  // grey
  warning: '#FFC107',  // yellow
  down: '#F44336',     // red
  default: '#2196F3',  // blue (fallback)
};

// ✅ Location-pin SVG generator
const getPinSVG = (color: string) => `
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="48" viewBox="0 0 24 24">
    <path fill="${color}" d="M12 2C8 2 5 5 5 9c0 5 7 13 7 13s7-8 7-13c0-4-3-7-7-7z"/>
    <circle cx="12" cy="9" r="3" fill="white"/>
  </svg>
`;

// Main route


interface PlantMapCardPageProps {
  selectedStatus: string | null;
}
export function PlantMapCardPage({ selectedStatus }: PlantMapCardPageProps) {
  console.log(selectedStatus);
  
  return (
    <div className="p-4 h-full">
      <Card className="rounded-lg shadow h-full flex flex-col">
        <CardContent className="p-0 h-full flex flex-col">
          {/* Map fills entire card dynamically */}
          <div className="w-full h-full flex-1">
                     <PlantMap selectedStatus={selectedStatus} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function PlantMap({ selectedStatus }: { selectedStatus: string | null }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const userId = sessionStorage.getItem('userId') ?? '3';
  const router = useRouter();

  const { data: blockSiteData } = useQuery({
    queryKey: [SiteQuery.GET_SITE_LIST_MAP, userId],
    queryFn: () => dashboardService.FetchMapSiteListByUserId(userId),
  });

  useEffect(() => {
    if (!mapRef.current || leafletMapRef.current) return;

    // ✅ Create map
    leafletMapRef.current = L.map(mapRef.current, {
      worldCopyJump: false,
      maxBounds: [
        [-90, -180],
        [90, 180],
      ],
      maxBoundsViscosity: 1.0,
      minZoom: 2,
      zoomSnap: 0.25,
    }).setView([23.5, 78.0], 5);

    // ✅ Add base layer
    L.tileLayer(
      `https://api.maptiler.com/maps/streets/{z}/{x}/{y}.png?key=ENa7J9xQprmlxh64Flmt`,
      {
        attribution: '&copy; <a href="https://www.maptiler.com/">MapTiler</a>',
        noWrap: true,
      }
    ).addTo(leafletMapRef.current);

    const handleResize = () => leafletMapRef.current?.invalidateSize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      leafletMapRef.current?.remove();
      leafletMapRef.current = null;
    };
  }, []);

  useEffect(() => {
    console.log(blockSiteData, 'Block Site Data');
    console.log(selectedStatus, 'Selected Status');
    
      const filteredSites = selectedStatus
      ? blockSiteData.filter(
          (site: any) =>
            site.siteStatus?.toLowerCase() === selectedStatus.toLowerCase()
        )
      : blockSiteData;
      console.log(filteredSites, 'Filtered Sites');
      
    if (!leafletMapRef.current || !filteredSites) return;
    const map = leafletMapRef.current;

    // Clear old markers
    map.eachLayer(layer => {
      if ((layer as any).options?.pane === 'markerPane') {
        map.removeLayer(layer);
      }
    });

    const markers = (L as any).markerClusterGroup();

    filteredSites.forEach((site: any) => {
      if (!site.latitude || !site.longitude) return;

      const color =
        statusColors[site.siteStatus?.toLowerCase()] ?? statusColors.default;

      const icon = L.divIcon({
        html: getPinSVG(color),
        className: '',
        iconSize: [32, 48],
        iconAnchor: [16, 48],
      });

      const marker = L.marker([site.latitude, site.longitude], { icon });

      // ✅ Tooltip on hover (site name)
      marker.bindTooltip(site.siteName ?? 'Unknown Site', {
        permanent: false,   // only show on hover
        direction: 'top',
        offset: [0, -40],
      });

      // ✅ On marker click, navigate to site overview
      marker.on('click', () => {
        router.navigate({
          to: '/user/siteoverview',
          search: {
            siteName: site.siteName,
            siteId: site.siteId,
          },
        });
      });

      markers.addLayer(marker);
    });

    map.addLayer(markers);
    if (markers.getLayers().length > 0) {
      map.fitBounds(markers.getBounds(), { padding: [50, 50] });
    }
  }, [blockSiteData,selectedStatus, router]);

  return (
    <div
      ref={mapRef}
      className="w-full h-full flex-1 rounded-lg shadow border"
      style={{ minHeight: '900px' }}
    />
  );
}

export default PlantMap;
