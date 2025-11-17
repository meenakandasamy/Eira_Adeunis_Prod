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

// SVG Marker
const getPinSVG = (color: string) => `
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="48" viewBox="0 0 24 24">
    <path fill="${color}" d="M12 2C8 2 5 5 5 9c0 5 7 13 7 13s7-8 7-13c0-4-3-7-7-7z"/>
    <circle cx="12" cy="9" r="3" fill="white"/>
  </svg>
`;

interface PlantMapCardPageProps {
  selectedStatus: string | null;
  resetKey: number; // 👈 NEW
}

export function PlantMapCardPage({ selectedStatus, resetKey }: PlantMapCardPageProps) {
  return (
    <div className="p-4 h-full">
      <Card className="rounded-lg shadow h-full flex flex-col">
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
  resetKey
}: {
  selectedStatus: string | null,
  resetKey: number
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

  // Initialize Map Only Once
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
    }).setView([23.5, 78.0], 5);

    L.tileLayer(
      `https://api.maptiler.com/maps/streets/{z}/{x}/{y}.png?key=ENa7J9xQprmlxh64Flmt`,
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

  // Render Markers + Clustering
  useEffect(() => {
    if (!leafletMapRef.current || !blockSiteData) return;

    const map = leafletMapRef.current;

    // Clean previous clusters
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

    // Cluster settings
    const markers = (L as any).markerClusterGroup({
      spiderfyOnClick: !!selectedStatus,
      zoomToBoundsOnClick: !!selectedStatus,
      disableClusteringAtZoom: selectedStatus ? 18 : null,

      iconCreateFunction: (cluster: any) => {
        const children = cluster.getAllChildMarkers();
        let hasRed = false;
        let hasOrange = false;
        let hasGrey = false;

        children.forEach((m: any) => {
          const color = m.options.customColor;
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
              border: 2px solid white;
              box-shadow: 0 0 4px rgba(0,0,0,0.3);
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
      });

      // Click allowed only in filtered mode
      if (selectedStatus) {
        marker.on('click', () => {
          router.navigate({
            to: '/user/siteoverview',
            search: {
              siteName: site.siteName,
              siteId: site.siteId,
            },
          });
        });
      }

      markers.addLayer(marker);
    });

    map.addLayer(markers);

    // 👇 RESET ONLY WHEN resetKey changes and status is null
    if (!selectedStatus && resetKey > 0) {
      map.flyTo([20, 0], 2, { animate: false });
      return;
    }

    // FILTERED MODE ZOOM
    if (selectedStatus && markers.getLayers().length > 0) {
      map.fitBounds(markers.getBounds(), { padding: [50, 50] });
    }

  }, [blockSiteData, selectedStatus, resetKey, router]);

  return (
    <div
      ref={mapRef}
      className="w-full h-full flex-1 rounded-lg shadow border"
      style={{ minHeight: '900px' }}
    />
  );
}

export default PlantMap;
