export interface UserLocation {
  country: string;
  city: string;
  lat: number;
  lng: number;
  zoom: number;
}

export const popularCities: Record<string, { cities: { name: string; lat: number; lng: number; zoom: number }[] }> = {
  Zimbabwe: {
    cities: [
      { name: 'Harare', lat: -17.83, lng: 31.05, zoom: 12 },
      { name: 'Bulawayo', lat: -20.15, lng: 28.58, zoom: 12 },
      { name: 'Mutare', lat: -18.97, lng: 32.67, zoom: 13 },
      { name: 'Gweru', lat: -19.45, lng: 29.82, zoom: 13 },
      { name: 'Masvingo', lat: -20.07, lng: 30.83, zoom: 13 },
      { name: 'Chinhoyi', lat: -17.37, lng: 30.20, zoom: 13 },
    ],
  },
  'South Africa': {
    cities: [
      { name: 'Johannesburg', lat: -26.20, lng: 28.05, zoom: 12 },
      { name: 'Cape Town', lat: -33.93, lng: 18.42, zoom: 12 },
      { name: 'Durban', lat: -29.86, lng: 31.02, zoom: 12 },
      { name: 'Pretoria', lat: -25.75, lng: 28.19, zoom: 12 },
      { name: 'Port Elizabeth', lat: -33.96, lng: 25.60, zoom: 12 },
      { name: 'Bloemfontein', lat: -29.12, lng: 26.21, zoom: 13 },
    ],
  },
  Kenya: {
    cities: [
      { name: 'Nairobi', lat: -1.29, lng: 36.82, zoom: 12 },
      { name: 'Mombasa', lat: -4.05, lng: 39.67, zoom: 12 },
      { name: 'Kisumu', lat: -0.09, lng: 34.77, zoom: 13 },
      { name: 'Nakuru', lat: -0.30, lng: 36.07, zoom: 13 },
      { name: 'Eldoret', lat: 0.52, lng: 35.27, zoom: 13 },
    ],
  },
  Nigeria: {
    cities: [
      { name: 'Lagos', lat: 6.52, lng: 3.38, zoom: 11 },
      { name: 'Abuja', lat: 9.06, lng: 7.49, zoom: 12 },
      { name: 'Kano', lat: 12.00, lng: 8.52, zoom: 12 },
      { name: 'Port Harcourt', lat: 4.82, lng: 7.03, zoom: 12 },
      { name: 'Ibadan', lat: 7.38, lng: 3.94, zoom: 12 },
    ],
  },
  Ghana: {
    cities: [
      { name: 'Accra', lat: 5.60, lng: -0.19, zoom: 12 },
      { name: 'Kumasi', lat: 6.69, lng: -1.62, zoom: 12 },
      { name: 'Tamale', lat: 9.40, lng: -0.84, zoom: 13 },
    ],
  },
  Tanzania: {
    cities: [
      { name: 'Dar es Salaam', lat: -6.79, lng: 39.28, zoom: 12 },
      { name: 'Dodoma', lat: -6.17, lng: 35.74, zoom: 13 },
      { name: 'Arusha', lat: -3.37, lng: 36.68, zoom: 13 },
    ],
  },
  Uganda: {
    cities: [
      { name: 'Kampala', lat: 0.35, lng: 32.58, zoom: 12 },
      { name: 'Entebbe', lat: 0.06, lng: 32.46, zoom: 13 },
    ],
  },
  Zambia: {
    cities: [
      { name: 'Lusaka', lat: -15.39, lng: 28.32, zoom: 12 },
      { name: 'Kitwe', lat: -12.80, lng: 28.21, zoom: 13 },
      { name: 'Ndola', lat: -12.96, lng: 28.63, zoom: 13 },
    ],
  },
  Mozambique: {
    cities: [
      { name: 'Maputo', lat: -25.97, lng: 32.57, zoom: 12 },
      { name: 'Beira', lat: -19.84, lng: 34.87, zoom: 13 },
    ],
  },
  Botswana: {
    cities: [
      { name: 'Gaborone', lat: -24.65, lng: 25.91, zoom: 13 },
      { name: 'Francistown', lat: -21.17, lng: 27.51, zoom: 13 },
    ],
  },
};

export const getStoredLocation = (): UserLocation | null => {
  const stored = localStorage.getItem('civicpulse_location');
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
};

export const storeLocation = (location: UserLocation) => {
  localStorage.setItem('civicpulse_location', JSON.stringify(location));
};

export const clearLocation = () => {
  localStorage.removeItem('civicpulse_location');
};
