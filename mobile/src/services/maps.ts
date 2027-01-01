import { Linking } from 'react-native';

const MAPS_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';

export const isGoogleMapsConfigured =
  Boolean(MAPS_KEY) && !MAPS_KEY.includes('YOUR_GOOGLE_MAPS_KEY');

export interface PlaceSuggestion {
  placeId: string;
  description: string;
}

export interface PlaceDetails {
  placeId: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
}

/** Search Abuja/Nigeria venues via Google Places Autocomplete (returns [] cleanly without a key). */
export async function searchPlaces(input: string): Promise<PlaceSuggestion[]> {
  if (!isGoogleMapsConfigured || input.trim().length < 3) return [];
  const url =
    `https://maps.googleapis.com/maps/api/place/autocomplete/json` +
    `?input=${encodeURIComponent(input)}&components=country:ng&key=${MAPS_KEY}`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = await res.json();
  if (!Array.isArray(data?.predictions)) return [];
  return data.predictions.map((p: { place_id: string; description: string }) => ({
    placeId: p.place_id,
    description: p.description,
  }));
}

/** Fetch canonical venue name, formatted address, and coordinates for a selected Place ID. */
export async function getPlaceDetails(placeId: string): Promise<PlaceDetails | null> {
  if (!isGoogleMapsConfigured || !placeId) return null;
  const url =
    `https://maps.googleapis.com/maps/api/place/details/json` +
    `?place_id=${encodeURIComponent(placeId)}` +
    `&fields=place_id,name,formatted_address,geometry/location` +
    `&key=${MAPS_KEY}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = await res.json();
  const result = data?.result;
  if (!result?.geometry?.location) return null;
  return {
    placeId: result.place_id ?? placeId,
    name: result.name ?? 'Selected Venue',
    address: result.formatted_address ?? '',
    lat: Number(result.geometry.location.lat),
    lng: Number(result.geometry.location.lng),
  };
}

/** Open confirmed coordinates OR a plain street address in Google Maps (no API key required). */
export async function navigateToAddressOrCoords(input: {
  address?: string;
  lat?: number;
  lng?: number;
}): Promise<void> {
  if (input.address?.trim()) {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(input.address.trim())}`;
    await Linking.openURL(url);
    return;
  }
  const url = `https://www.google.com/maps/dir/?api=1&destination=${input.lat ?? 9.0765},${input.lng ?? 7.4951}`;
  await Linking.openURL(url);
}

/** Open confirmed entrance coordinates in Google Maps for turn-by-turn navigation. */
export async function navigateToCoordinates(lat: number, lng: number): Promise<void> {
  const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  await Linking.openURL(url);
}
