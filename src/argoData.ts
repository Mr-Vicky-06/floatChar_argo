export interface ArgoFloat {
  id: string;
  lat: number;
  lng: number;
  temp: number;
  salinity: number;
  pressure: number;
  lastUpdate: string;
}

export const ARGO_FLOATS: ArgoFloat[] = [
  { id: "Q4901234", lat: 45.523, lng: -30.678, temp: 12.4, salinity: 35.2, pressure: 1013.2, lastUpdate: "2026-04-07T10:00Z" },
  { id: "P5904567", lat: -25.123, lng: -120.456, temp: 18.2, salinity: 34.8, pressure: 1014.5, lastUpdate: "2026-04-07T09:45Z" },
  { id: "I6907890", lat: -12.345, lng: 75.890, temp: 24.1, salinity: 35.5, pressure: 1012.8, lastUpdate: "2026-04-07T09:30Z" },
  { id: "S7901357", lat: -62.111, lng: 10.222, temp: 1.8, salinity: 33.9, pressure: 1009.4, lastUpdate: "2026-04-07T09:15Z" },
  { id: "N8902468", lat: 38.666, lng: 142.777, temp: 15.6, salinity: 34.2, pressure: 1011.1, lastUpdate: "2026-04-07T09:00Z" },
  { id: "A9903579", lat: 20.000, lng: -60.000, temp: 21.3, salinity: 36.1, pressure: 1015.0, lastUpdate: "2026-04-07T08:45Z" },
  { id: "E0904680", lat: 0.123, lng: -170.987, temp: 27.5, salinity: 34.5, pressure: 1010.2, lastUpdate: "2026-04-07T08:30Z" }
];
