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

// Status color mapping
const statusColors: Record<string, string> = {
  active: '#4CAF50',
  offline: '#9E9E9E',
  warning: '#FFC107',
  down: '#F44336',
  default: '#2196F3',
};

// SVG Marker with enhanced visibility for dark mode
const getPinSVG = (color: string) => `
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="48" viewBox="0 0 24 24">
    <path fill="${color}" stroke="#1a1a1a" stroke-width="0.5" d="M12 2C8 2 5 5 5 9c0 5 7 13 7 13s7-8 7-13c0-4-3-7-7-7z"/>
    <circle cx="12" cy="9" r="3" fill="white"/>
  </svg>
`;

interface PlantMapCardPageProps {
  selectedStatus: string | null;
  resetKey?: number;
}

const DEFAULT_CENTER: [number, number] = [20, 0]; // Center of world
const DEFAULT_ZOOM = 2; // World view
const isDarkMode = document.documentElement.classList.contains('dark');



export function PlantMapCardPage({
  selectedStatus,
  resetKey = 0,
}: PlantMapCardPageProps) {
  return (
    <div className="p-4 h-full ">
      <Card className="rounded-lg shadow-xl h-full flex flex-col bg-gray-900 border-gray-800">
        <CardContent className="p-0 h-full flex flex-col">
          <div className="w-full h-full flex-1">
            <PlantMap selectedStatus={selectedStatus} resetKey={resetKey} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function PlantMap({
  selectedStatus,
  resetKey = 0,
}: {
  selectedStatus: string | null;
  resetKey?: number;
}) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const clusterRef = useRef<any>(null);
  const userId = sessionStorage.getItem('userId') ?? '3';
  const router = useRouter();

  const { data: blockSiteData } = useQuery({
    queryKey: [SiteQuery.GET_SITE_LIST_MAP, userId],
    queryFn: () => dashboardService.FetchMapSiteListByUserId(userId),
  });

  // Initialize Map with dark mode tiles
  useEffect(() => {
    if (!mapRef.current || leafletMapRef.current) return;

    leafletMapRef.current = L.map(mapRef.current, {
      worldCopyJump: false,
      maxBounds: [
        [-90, -180],
        [90, 180],
      ],
      maxBoundsViscosity: 1.0,
      minZoom: 2,
      zoomSnap: 0.25,
    }).setView(DEFAULT_CENTER, DEFAULT_ZOOM);

    // Dark mode map tiles
    L.tileLayer(
      `https://api.maptiler.com/maps/streets-v2-dark/{z}/{x}/{y}.png?key=ENa7J9xQprmlxh64Flmt`,
      {
        attribution: '&copy; MapTiler',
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

  // Render Markers + Clusters
  useEffect(() => {
    if (!leafletMapRef.current || !blockSiteData) return;
    const map = leafletMapRef.current;

    if (clusterRef.current) {
      clusterRef.current.clearLayers();
      map.removeLayer(clusterRef.current);
    }

    const filteredSites = selectedStatus
      ? blockSiteData.filter(
          (site: any) =>
            site.siteStatus?.toLowerCase() === selectedStatus.toLowerCase()
        )
      : blockSiteData;

    const markers = (L as any).markerClusterGroup({
      iconCreateFunction: (cluster: any) => {
        const children = cluster.getAllChildMarkers();
        let hasRed = false;
        let hasOrange = false;
        let hasGrey = false;

        children.forEach((marker: any) => {
          const color = marker.options.customColor;
          if (color === statusColors.down) hasRed = true;
          else if (color === statusColors.warning) hasOrange = true;
          else if (color === statusColors.offline) hasGrey = true;
        });

        let clusterColor = statusColors.active;
        if (hasRed) clusterColor = statusColors.down;
        else if (hasOrange) clusterColor = statusColors.warning;
        else if (hasGrey) clusterColor = statusColors.offline;

        return L.divIcon({
          html: `
            <div style="
              background-color: ${clusterColor};
              color: white;
              width: 40px;
              height: 40px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              font-weight: bold;
              border: 2px solid #1a1a1a;
              box-shadow: 0 0 8px rgba(0,0,0,0.6);
            ">
              ${cluster.getChildCount()}
            </div>
          `,
          className: 'custom-cluster-icon',
          iconSize: [40, 40],
        });
      },
    });

    clusterRef.current = markers;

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
      marker.options.customColor = color;

      marker.bindTooltip(site.siteName || 'Unknown Site', {
        permanent: false,
        direction: 'top',
        offset: [0, -40],
        className: 'dark-mode-tooltip',
      });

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

    // Auto-fit all markers (whether filtered or total)
    if (markers.getLayers().length > 0) {
      map.fitBounds(markers.getBounds(), { padding: [50, 50] });
    }

  }, [blockSiteData, selectedStatus, router]);

  // Reset zoom when user toggles Total Sites
  useEffect(() => {
    if (!leafletMapRef.current) return;
    if (clusterRef.current && clusterRef.current.getLayers().length > 0) {
      leafletMapRef.current.fitBounds(
        clusterRef.current.getBounds(),
        { padding: [50, 50] }
      );
    }
  }, [resetKey, selectedStatus]);

  return (
    <>
      <style>{`
        .dark-mode-tooltip {
          background-color: #1f2937 !important;
          color: #f9fafb !important;
          border: 1px solid #374151 !important;
          border-radius: 6px !important;
          font-weight: 500 !important;
          padding: 6px 12px !important;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.4) !important;
        }
        .dark-mode-tooltip::before {
          border-top-color: #1f2937 !important;
        }
        .leaflet-container {
          background-color: #0a0a0a !important;
        }
        .leaflet-control-zoom a {
          background-color: #1f2937 !important;
          color: #f9fafb !important;
          border: 1px solid #374151 !important;
        }
        .leaflet-control-zoom a:hover {
          background-color: #374151 !important;
        }
        .leaflet-bar {
          border: 1px solid #374151 !important;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.4) !important;
        }
        .leaflet-control-attribution {
          background-color: rgba(31, 41, 55, 0.8) !important;
          color: #9ca3af !important;
        }
        .leaflet-control-attribution a {
          color: #60a5fa !important;
        }
      `}</style>
      <div
        ref={mapRef}
        className="w-full h-full flex-1 rounded-lg shadow-xl border border-gray-800"
        style={{ minHeight: '900px' }}
      />
    </>
  );
}

export default PlantMap;