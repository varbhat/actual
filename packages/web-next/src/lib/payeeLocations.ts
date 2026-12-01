import { useSyncExternalStore } from 'react';

// Payee locations (Actual mobile): remember where a payee is, suggest nearby payees.
import type {
  NearbyPayeeEntity,
  PayeeLocationEntity,
} from '@actual-app/core/types/models';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { send } from './backend';

type Coords = { latitude: number; longitude: number };

let coords: Coords | null = null;
const subs = new Set<() => void>();

/** Asks the browser for the current position (only when the user asks). */
export function requestPosition(): Promise<Coords> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      return reject(new Error('Location is not available on this device.'));
    }
    navigator.geolocation.getCurrentPosition(
      p => {
        coords = { latitude: p.coords.latitude, longitude: p.coords.longitude };
        subs.forEach(s => s());
        resolve(coords);
      },
      e => reject(new Error(e.message)),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  });
}

export function useCurrentPosition() {
  return useSyncExternalStore(
    cb => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => coords,
  );
}

export function useNearbyPayees() {
  const pos = useCurrentPosition();
  return useQuery({
    queryKey: ['payees', 'payee_locations', 'nearby', pos],
    enabled: !!pos,
    queryFn: async () =>
      (await send('payees-get-nearby', {
        latitude: pos!.latitude,
        longitude: pos!.longitude,
        maxDistance: 500,
      })) as NearbyPayeeEntity[],
  });
}

export async function savePayeeLocation(payeeId: string) {
  const c = coords ?? (await requestPosition());
  return send('payee-location-create', {
    payeeId,
    latitude: c.latitude,
    longitude: c.longitude,
  });
}

/** Saved locations of one payee. */
export function usePayeeLocations(payeeId: string) {
  return useQuery({
    queryKey: ['payees', 'payee_locations', 'list', payeeId],
    queryFn: async () =>
      (await send('payee-locations-get', { payeeId })) as PayeeLocationEntity[],
  });
}

/** "Forget location" (desktop's PayeeAutocomplete): delete a saved location. */
export function useForgetPayeeLocation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (locationId: string) =>
      send('payee-location-delete', { id: locationId }),
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: ['payees', 'payee_locations'],
      }),
  });
}
