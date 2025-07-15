import { createFileRoute } from '@tanstack/react-router';
import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import ReactDOMServer from 'react-dom/server';
import { useQuery } from '@tanstack/react-query';
import { dashboardService, SiteQuery } from '@/integrations/Services/dashboardService';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

const MAPTILER_API_KEY = 'ENa7J9xQprmlxh64Flmt';

const colorList = [
  '#FF4D4D', '#4DA6FF', '#A64DFF', '#4DFF88', '#FFD24D',
  '#FF4DB8', '#4DFFF2', '#B84DFF', '#FF944D', '#4D6BFF'
];

const getColorByBlockId = (blockId: number) =>
  colorList[blockId % colorList.length];

const getColoredPinSVG = (color: string) => `
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="40" viewBox="0 0 24 48">
    <circle cx="12" cy="12" r="10" fill="${color}" />
    <circle cx="12" cy="12" r="4" fill="white" />
    <rect x="11" y="20" width="2" height="24" fill="#333" rx="1"/>
  </svg>
`;

export const Route = createFileRoute('/user/PlantMapCard')({
  component: PlantMapCardPage,
});

export function PlantMapCardPage() {
  return (
    <div className="p-4">
      <Card className="rounded-lg shadow">
        <CardContent className="p-0">
          <div className="h-[600px] w-full">
            <PlantMap />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function PlantMap() {
  const mapRef = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const userId = sessionStorage.getItem('userId') ?? '3';

  const { data: blockSiteData, isLoading } = useQuery({
    queryKey: [SiteQuery.GET_SITE_LIST_MAP, userId],
    queryFn: () => dashboardService.FetchMapSiteListByUserId(userId),
    enabled: mapReady, // wait until map is ready
  });

  useEffect(() => {
    if (!mapRef.current || map.current) return;

    requestAnimationFrame(() => {
      map.current = new maplibregl.Map({
        container: mapRef.current!,
        style: `https://api.maptiler.com/maps/landscape/style.json?key=${MAPTILER_API_KEY}`,
        center: [78.0, 23.5],
        zoom: 5,
        minZoom: 4,
        maxZoom: 18,
      });

      map.current.addControl(new maplibregl.NavigationControl(), 'top-right');
      (map.current as any).markers = [];

      setMapReady(true); // mark map as initialized
    });

    return () => map.current?.remove();
  }, []);

  useEffect(() => {
    if (!map.current || !blockSiteData) return;

    const currentMap = map.current as any;
    currentMap.markers.forEach((m: any) => m.remove());
    currentMap.markers = [];

    blockSiteData.forEach((block: any) => {
      const color = getColorByBlockId(block.blockId);
      const sites = block.siteDetailsForMapDTO || [];

      sites.forEach((site: any) => {
        const lat = parseFloat(site.latitude);
        const lng = parseFloat(site.longitude);
        if (isNaN(lat) || isNaN(lng)) return;

        const popupContent = ReactDOMServer.renderToString(
          <div className="text-sm p-2 rounded-md bg-white shadow-md max-w-xs">
            <p className="font-semibold text-gray-700">{site.siteName}</p>
          </div>
        );

        const markerElement = document.createElement('div');
        markerElement.style.transform = 'translate(-50%, -100%)';
        markerElement.style.cursor = 'pointer';
        markerElement.style.width = '24px';
        markerElement.style.height = '40px';
        markerElement.innerHTML = getColoredPinSVG(color);

        const marker = new maplibregl.Marker({ element: markerElement })
          .setLngLat([lng, lat])
          .setPopup(new maplibregl.Popup({ offset: 25 }).setHTML(popupContent))
          .addTo(map.current!);

        currentMap.markers.push(marker);
      });
    });
  }, [blockSiteData]);

  return (
    <div
      ref={mapRef}
      className="w-full h-full rounded-lg shadow border"
    />
  );
}
