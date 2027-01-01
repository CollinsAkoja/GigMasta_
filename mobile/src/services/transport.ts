import { Linking } from 'react-native';
import { Venue } from '@/types/models';

export interface RideOption {
  id: 'uber' | 'bolt' | 'indrive' | 'gigl' | 'maps';
  name: string;
  subtitle: string;
  url: string;
  accent: string;
}

/**
 * Build universal ride & logistics handoff links straight to the venue address.
 * No API key required — opens the provider's app (if installed) or mobile web checkout.
 */
export function buildRideOptions(venue: Pick<Venue, 'name' | 'address' | 'area' | 'lat' | 'lng'>): RideOption[] {
  const fullAddress = `${venue.name}, ${venue.address || venue.area}, Nigeria`.trim();
  const encAddr = encodeURIComponent(fullAddress);
  const encName = encodeURIComponent(venue.name);

  return [
    {
      id: 'uber',
      name: 'Uber',
      subtitle: 'Ride straight to this address',
      url: `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=${encAddr}&dropoff[nickname]=${encName}&dropoff[latitude]=${venue.lat}&dropoff[longitude]=${venue.lng}`,
      accent: '#FFFFFF',
    },
    {
      id: 'bolt',
      name: 'Bolt',
      subtitle: 'Popular fast rides across Abuja',
      url: `https://bolt.eu/?dropoff=${encAddr}`,
      accent: '#22C55E',
    },
    {
      id: 'indrive',
      name: 'inDrive',
      subtitle: 'Negotiate your own fare to the venue',
      url: 'https://indrive.com/',
      accent: '#A3E635',
    },
    {
      id: 'gigl',
      name: 'GIG Logistics',
      subtitle: 'Dispatch drums, amps & heavy gear',
      url: 'https://giglogistics.com/',
      accent: '#FF9F00',
    },
    {
      id: 'maps',
      name: 'Google Maps',
      subtitle: 'View route & open directions',
      url: `https://www.google.com/maps/search/?api=1&query=${encAddr}`,
      accent: '#CFA3FF',
    },
  ];
}

export async function openRideProvider(option: RideOption): Promise<void> {
  await Linking.openURL(option.url);
}
