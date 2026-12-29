import "leaflet/dist/leaflet.css";
import React from "react";
import { MapContainer, TileLayer } from "react-leaflet";

const SATELLITE_URL =
  "https://www.ign.es/wmts/pnoa-ma?service=WMTS&request=GetTile&version=1.0.0" +
  "&layer=OI.OrthoimageCoverage&style=default&format=image/jpeg" +
  "&tilematrixset=GoogleMapsCompatible&tilematrix={z}&tilerow={y}&tilecol={x}";

interface SatelliteMapProps {
  zoom: number;
  children: React.ReactNode;
}

/** The satellite map shared by the browser versions of the maps. */
export function SatelliteMap({ zoom, children }: SatelliteMapProps) {
  return (
    <MapContainer
      center={[38.13108, -4.776098]}
      zoom={zoom}
      style={{ width: "100%", height: "100%" }}
    >
      <TileLayer
        url={SATELLITE_URL}
        maxZoom={20}
        attribution='PNOA cedido por © <a href="https://www.ign.es">Instituto Geográfico Nacional</a>'
      />
      {children}
    </MapContainer>
  );
}
