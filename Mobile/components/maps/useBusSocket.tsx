import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { SERVER_URL } from '@/constants/config';
import api from '@/services/api';

export type LiveBus = {
  bus_id: number;
  plate?: string;
  latitude: number;
  longitude: number;
  speed: number | null;
  heading: number | null;
};

export function useBusSocket(routeId: number | null) {
  const [liveBuses, setLiveBuses] = useState<Record<number, LiveBus>>({});

  useEffect(() => {
    setLiveBuses({});
    if (routeId === null) return;

    let cancelled = false;
    const socket = io(SERVER_URL, { transports: ['websocket'] });

    socket.on('connect', () => socket.emit('route:subscribe', routeId));
    socket.on('bus:location', (bus: LiveBus) => {
      setLiveBuses((prev) => ({
        ...prev,
        [bus.bus_id]: { ...prev[bus.bus_id], ...bus },
      }));
    });

    api
      .get<{
        buses: {
          id: number;
          plate: string;
          latitude: number;
          longitude: number;
        }[];
      }>(`/routes/${routeId}/details`)
      .then(({ data }) => {
        if (cancelled) return;
        setLiveBuses((prev) => ({
          ...Object.fromEntries(
            data.buses.map((bus) => [
              bus.id,
              {
                bus_id: bus.id,
                plate: bus.plate,
                latitude: bus.latitude,
                longitude: bus.longitude,
                speed: null,
                heading: null,
              },
            ])
          ),
          ...prev,
        }));
      })
      .catch(() => null);

    return () => {
      cancelled = true;
      socket.emit('route:unsubscribe', routeId);
      socket.disconnect();
    };
  }, [routeId]);

  return liveBuses;
}