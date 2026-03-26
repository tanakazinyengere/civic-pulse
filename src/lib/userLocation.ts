export interface UserLocation {
  country: string;
  city: string;
  lat: number;
  lng: number;
  zoom: number;
}

export const popularCities: Record<string, { cities: { name: string; lat: number; lng: number; zoom: number }[] }> = {
  Algeria: {
    cities: [
      { name: 'Algiers', lat: 36.75, lng: 3.06, zoom: 12 },
      { name: 'Oran', lat: 35.70, lng: -0.63, zoom: 12 },
      { name: 'Constantine', lat: 36.37, lng: 6.61, zoom: 13 },
      { name: 'Annaba', lat: 36.90, lng: 7.77, zoom: 13 },
    ],
  },
  Angola: {
    cities: [
      { name: 'Luanda', lat: -8.84, lng: 13.23, zoom: 12 },
      { name: 'Huambo', lat: -12.78, lng: 15.74, zoom: 13 },
      { name: 'Lobito', lat: -12.35, lng: 13.55, zoom: 13 },
    ],
  },
  Benin: {
    cities: [
      { name: 'Cotonou', lat: 6.37, lng: 2.39, zoom: 13 },
      { name: 'Porto-Novo', lat: 6.50, lng: 2.60, zoom: 13 },
    ],
  },
  Botswana: {
    cities: [
      { name: 'Gaborone', lat: -24.65, lng: 25.91, zoom: 13 },
      { name: 'Francistown', lat: -21.17, lng: 27.51, zoom: 13 },
    ],
  },
  'Burkina Faso': {
    cities: [
      { name: 'Ouagadougou', lat: 12.37, lng: -1.52, zoom: 12 },
      { name: 'Bobo-Dioulasso', lat: 11.18, lng: -4.30, zoom: 13 },
    ],
  },
  Burundi: {
    cities: [
      { name: 'Bujumbura', lat: -3.38, lng: 29.36, zoom: 13 },
      { name: 'Gitega', lat: -3.43, lng: 29.93, zoom: 13 },
    ],
  },
  'Cabo Verde': {
    cities: [
      { name: 'Praia', lat: 14.93, lng: -23.51, zoom: 13 },
    ],
  },
  Cameroon: {
    cities: [
      { name: 'Douala', lat: 4.05, lng: 9.70, zoom: 12 },
      { name: 'Yaoundé', lat: 3.87, lng: 11.52, zoom: 12 },
      { name: 'Bamenda', lat: 5.96, lng: 10.15, zoom: 13 },
    ],
  },
  'Central African Republic': {
    cities: [
      { name: 'Bangui', lat: 4.36, lng: 18.56, zoom: 13 },
    ],
  },
  Chad: {
    cities: [
      { name: "N'Djamena", lat: 12.13, lng: 15.05, zoom: 13 },
    ],
  },
  Comoros: {
    cities: [
      { name: 'Moroni', lat: -11.70, lng: 43.26, zoom: 14 },
    ],
  },
  Congo: {
    cities: [
      { name: 'Brazzaville', lat: -4.27, lng: 15.28, zoom: 13 },
      { name: 'Pointe-Noire', lat: -4.78, lng: 11.86, zoom: 13 },
    ],
  },
  'DR Congo': {
    cities: [
      { name: 'Kinshasa', lat: -4.32, lng: 15.31, zoom: 12 },
      { name: 'Lubumbashi', lat: -11.66, lng: 27.48, zoom: 13 },
      { name: 'Mbuji-Mayi', lat: -6.15, lng: 23.59, zoom: 13 },
      { name: 'Goma', lat: -1.68, lng: 29.23, zoom: 13 },
    ],
  },
  Djibouti: {
    cities: [
      { name: 'Djibouti', lat: 11.59, lng: 43.15, zoom: 13 },
    ],
  },
  Egypt: {
    cities: [
      { name: 'Cairo', lat: 30.04, lng: 31.24, zoom: 11 },
      { name: 'Alexandria', lat: 31.20, lng: 29.92, zoom: 12 },
      { name: 'Giza', lat: 30.01, lng: 31.21, zoom: 12 },
      { name: 'Luxor', lat: 25.69, lng: 32.64, zoom: 13 },
    ],
  },
  'Equatorial Guinea': {
    cities: [
      { name: 'Malabo', lat: 3.75, lng: 8.78, zoom: 13 },
    ],
  },
  Eritrea: {
    cities: [
      { name: 'Asmara', lat: 15.34, lng: 38.93, zoom: 13 },
    ],
  },
  Eswatini: {
    cities: [
      { name: 'Mbabane', lat: -26.32, lng: 31.13, zoom: 13 },
      { name: 'Manzini', lat: -26.49, lng: 31.37, zoom: 13 },
    ],
  },
  Ethiopia: {
    cities: [
      { name: 'Addis Ababa', lat: 9.02, lng: 38.75, zoom: 12 },
      { name: 'Dire Dawa', lat: 9.60, lng: 41.85, zoom: 13 },
      { name: 'Bahir Dar', lat: 11.60, lng: 37.39, zoom: 13 },
    ],
  },
  Gabon: {
    cities: [
      { name: 'Libreville', lat: 0.39, lng: 9.45, zoom: 13 },
    ],
  },
  Gambia: {
    cities: [
      { name: 'Banjul', lat: 13.45, lng: -16.58, zoom: 13 },
      { name: 'Serekunda', lat: 13.44, lng: -16.68, zoom: 13 },
    ],
  },
  Ghana: {
    cities: [
      { name: 'Accra', lat: 5.60, lng: -0.19, zoom: 12 },
      { name: 'Kumasi', lat: 6.69, lng: -1.62, zoom: 12 },
      { name: 'Tamale', lat: 9.40, lng: -0.84, zoom: 13 },
      { name: 'Takoradi', lat: 4.88, lng: -1.76, zoom: 13 },
    ],
  },
  Guinea: {
    cities: [
      { name: 'Conakry', lat: 9.64, lng: -13.58, zoom: 12 },
    ],
  },
  'Guinea-Bissau': {
    cities: [
      { name: 'Bissau', lat: 11.86, lng: -15.60, zoom: 13 },
    ],
  },
  'Ivory Coast': {
    cities: [
      { name: 'Abidjan', lat: 5.36, lng: -4.01, zoom: 12 },
      { name: 'Yamoussoukro', lat: 6.83, lng: -5.28, zoom: 13 },
      { name: 'Bouaké', lat: 7.69, lng: -5.03, zoom: 13 },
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
  Lesotho: {
    cities: [
      { name: 'Maseru', lat: -29.31, lng: 27.48, zoom: 13 },
    ],
  },
  Liberia: {
    cities: [
      { name: 'Monrovia', lat: 6.30, lng: -10.80, zoom: 13 },
    ],
  },
  Libya: {
    cities: [
      { name: 'Tripoli', lat: 32.90, lng: 13.18, zoom: 12 },
      { name: 'Benghazi', lat: 32.12, lng: 20.07, zoom: 12 },
    ],
  },
  Madagascar: {
    cities: [
      { name: 'Antananarivo', lat: -18.91, lng: 47.52, zoom: 12 },
      { name: 'Toamasina', lat: -18.15, lng: 49.40, zoom: 13 },
    ],
  },
  Malawi: {
    cities: [
      { name: 'Lilongwe', lat: -13.96, lng: 33.79, zoom: 13 },
      { name: 'Blantyre', lat: -15.79, lng: 35.00, zoom: 13 },
    ],
  },
  Mali: {
    cities: [
      { name: 'Bamako', lat: 12.64, lng: -8.00, zoom: 12 },
      { name: 'Timbuktu', lat: 16.77, lng: -3.01, zoom: 13 },
    ],
  },
  Mauritania: {
    cities: [
      { name: 'Nouakchott', lat: 18.09, lng: -15.98, zoom: 12 },
    ],
  },
  Mauritius: {
    cities: [
      { name: 'Port Louis', lat: -20.16, lng: 57.50, zoom: 13 },
    ],
  },
  Morocco: {
    cities: [
      { name: 'Casablanca', lat: 33.57, lng: -7.59, zoom: 12 },
      { name: 'Rabat', lat: 34.02, lng: -6.83, zoom: 12 },
      { name: 'Marrakech', lat: 31.63, lng: -8.01, zoom: 12 },
      { name: 'Fes', lat: 34.03, lng: -5.00, zoom: 12 },
      { name: 'Tangier', lat: 35.78, lng: -5.81, zoom: 12 },
    ],
  },
  Mozambique: {
    cities: [
      { name: 'Maputo', lat: -25.97, lng: 32.57, zoom: 12 },
      { name: 'Beira', lat: -19.84, lng: 34.87, zoom: 13 },
      { name: 'Nampula', lat: -15.12, lng: 39.27, zoom: 13 },
    ],
  },
  Namibia: {
    cities: [
      { name: 'Windhoek', lat: -22.56, lng: 17.08, zoom: 13 },
      { name: 'Walvis Bay', lat: -22.96, lng: 14.51, zoom: 13 },
    ],
  },
  Niger: {
    cities: [
      { name: 'Niamey', lat: 13.51, lng: 2.11, zoom: 13 },
    ],
  },
  Nigeria: {
    cities: [
      { name: 'Lagos', lat: 6.52, lng: 3.38, zoom: 11 },
      { name: 'Abuja', lat: 9.06, lng: 7.49, zoom: 12 },
      { name: 'Kano', lat: 12.00, lng: 8.52, zoom: 12 },
      { name: 'Port Harcourt', lat: 4.82, lng: 7.03, zoom: 12 },
      { name: 'Ibadan', lat: 7.38, lng: 3.94, zoom: 12 },
      { name: 'Enugu', lat: 6.44, lng: 7.50, zoom: 13 },
    ],
  },
  Rwanda: {
    cities: [
      { name: 'Kigali', lat: -1.94, lng: 30.06, zoom: 13 },
    ],
  },
  'São Tomé and Príncipe': {
    cities: [
      { name: 'São Tomé', lat: 0.34, lng: 6.73, zoom: 14 },
    ],
  },
  Senegal: {
    cities: [
      { name: 'Dakar', lat: 14.72, lng: -17.47, zoom: 12 },
      { name: 'Saint-Louis', lat: 16.02, lng: -16.49, zoom: 13 },
    ],
  },
  Seychelles: {
    cities: [
      { name: 'Victoria', lat: -4.62, lng: 55.45, zoom: 14 },
    ],
  },
  'Sierra Leone': {
    cities: [
      { name: 'Freetown', lat: 8.48, lng: -13.23, zoom: 13 },
    ],
  },
  Somalia: {
    cities: [
      { name: 'Mogadishu', lat: 2.05, lng: 45.32, zoom: 12 },
      { name: 'Hargeisa', lat: 9.56, lng: 44.06, zoom: 13 },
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
      { name: 'Soweto', lat: -26.27, lng: 27.86, zoom: 13 },
    ],
  },
  'South Sudan': {
    cities: [
      { name: 'Juba', lat: 4.85, lng: 31.58, zoom: 13 },
    ],
  },
  Sudan: {
    cities: [
      { name: 'Khartoum', lat: 15.50, lng: 32.56, zoom: 12 },
      { name: 'Omdurman', lat: 15.64, lng: 32.48, zoom: 13 },
    ],
  },
  Tanzania: {
    cities: [
      { name: 'Dar es Salaam', lat: -6.79, lng: 39.28, zoom: 12 },
      { name: 'Dodoma', lat: -6.17, lng: 35.74, zoom: 13 },
      { name: 'Arusha', lat: -3.37, lng: 36.68, zoom: 13 },
      { name: 'Mwanza', lat: -2.52, lng: 32.90, zoom: 13 },
    ],
  },
  Togo: {
    cities: [
      { name: 'Lomé', lat: 6.17, lng: 1.23, zoom: 13 },
    ],
  },
  Tunisia: {
    cities: [
      { name: 'Tunis', lat: 36.81, lng: 10.17, zoom: 12 },
      { name: 'Sfax', lat: 34.74, lng: 10.76, zoom: 13 },
    ],
  },
  Uganda: {
    cities: [
      { name: 'Kampala', lat: 0.35, lng: 32.58, zoom: 12 },
      { name: 'Entebbe', lat: 0.06, lng: 32.46, zoom: 13 },
      { name: 'Jinja', lat: 0.44, lng: 33.20, zoom: 13 },
    ],
  },
  Zambia: {
    cities: [
      { name: 'Lusaka', lat: -15.39, lng: 28.32, zoom: 12 },
      { name: 'Kitwe', lat: -12.80, lng: 28.21, zoom: 13 },
      { name: 'Ndola', lat: -12.96, lng: 28.63, zoom: 13 },
      { name: 'Livingstone', lat: -17.84, lng: 25.86, zoom: 13 },
    ],
  },
  Zimbabwe: {
    cities: [
      { name: 'Harare', lat: -17.83, lng: 31.05, zoom: 12 },
      { name: 'Bulawayo', lat: -20.15, lng: 28.58, zoom: 12 },
      { name: 'Mutare', lat: -18.97, lng: 32.67, zoom: 13 },
      { name: 'Gweru', lat: -19.45, lng: 29.82, zoom: 13 },
      { name: 'Masvingo', lat: -20.07, lng: 30.83, zoom: 13 },
      { name: 'Chinhoyi', lat: -17.37, lng: 30.20, zoom: 13 },
      { name: 'Kadoma', lat: -18.33, lng: 29.92, zoom: 13 },
      { name: 'Victoria Falls', lat: -17.93, lng: 25.83, zoom: 13 },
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
