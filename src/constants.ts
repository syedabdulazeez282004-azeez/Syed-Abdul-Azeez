import { Bus } from './types';

export const AIRPORTS = [
  { code: 'DEL', name: 'New Delhi', city: 'Delhi' },
  { code: 'BOM', name: 'Mumbai', city: 'Mumbai' },
  { code: 'BLR', name: 'Bengaluru', city: 'Bangalore' },
  { code: 'MAA', name: 'Chennai', city: 'Chennai' },
  { code: 'CCU', name: 'Kolkata', city: 'Kolkata' },
  { code: 'HYD', name: 'Hyderabad', city: 'Hyderabad' },
  { code: 'DXB', name: 'Dubai', city: 'Dubai' },
  { code: 'LHR', name: 'London', city: 'London' },
  { code: 'JFK', name: 'New York', city: 'New York' },
  { code: 'SIN', name: 'Singapore', city: 'Singapore' },
];

export const CITIES = [
  'Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Goa', 'Jaipur', 'Udaipur', 'Shimla', 'Manali'
];

export const AMENITIES = [
  'Free WiFi', 'Swimming Pool', 'Gym', 'Restaurant', 'Bar', 'Spa', 'Parking', 'Room Service'
];

export const CURRENCIES = [
  { code: 'INR', symbol: '₹' },
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
];

export const TRAINS = [
  {
    id: 't1',
    name: 'Rajdhani Express',
    number: '12423',
    origin: 'Delhi',
    destination: 'Mumbai',
    departureTime: '2026-03-28T16:30:00Z',
    arrivalTime: '2026-03-29T08:30:00Z',
    duration: '16h 00m',
    classes: [
      { type: '1A', price: 4500, availability: 'Available 12' },
      { type: '2A', price: 3200, availability: 'Available 45' },
      { type: '3A', price: 2100, availability: 'WL 5' },
    ]
  },
  {
    id: 't2',
    name: 'Shatabdi Express',
    number: '12002',
    origin: 'Delhi',
    destination: 'Jaipur',
    departureTime: '2026-03-28T06:00:00Z',
    arrivalTime: '2026-03-28T14:00:00Z',
    duration: '8h 00m',
    classes: [
      { type: 'EC', price: 2500, availability: 'Available 8' },
      { type: 'CC', price: 1200, availability: 'Available 120' },
    ]
  },
  {
    id: 't3',
    name: 'Duronto Express',
    number: '12267',
    origin: 'Mumbai',
    destination: 'Ahmedabad',
    departureTime: '2026-03-28T23:00:00Z',
    arrivalTime: '2026-03-29T06:00:00Z',
    duration: '7h 00m',
    classes: [
      { type: '1A', price: 2800, availability: 'Available 4' },
      { type: '2A', price: 1800, availability: 'Available 22' },
      { type: '3A', price: 1200, availability: 'Available 56' },
    ]
  }
];

export const BUSES: Bus[] = [
  {
    id: 'b1',
    operator: 'Zingbus',
    busType: 'AC',
    seatType: 'Sleeper',
    origin: 'Delhi',
    destination: 'Jaipur',
    departureTime: '2026-03-28T22:00:00Z',
    arrivalTime: '2026-03-29T04:00:00Z',
    duration: '6h 00m',
    price: 850,
    availableSeats: 12,
    rating: 4.5,
    amenities: ['WiFi', 'Water Bottle', 'Blanket', 'Charging Point'],
    boardingPoints: ['ISBT Kashmiri Gate', 'Majnu ka Tilla'],
    droppingPoints: ['Sindhi Camp', '200 Ft Bypass'],
    singleSeatAvailable: true,
    isPrimo: true
  },
  {
    id: 'b2',
    operator: 'IntrCity SmartBus',
    busType: 'AC',
    seatType: 'Seater',
    origin: 'Mumbai',
    destination: 'Pune',
    departureTime: '2026-03-28T08:00:00Z',
    arrivalTime: '2026-03-28T11:30:00Z',
    duration: '3h 30m',
    price: 450,
    availableSeats: 24,
    rating: 4.2,
    amenities: ['Water Bottle', 'Charging Point'],
    boardingPoints: ['Borivali', 'Andheri', 'Sion'],
    droppingPoints: ['Wakad', 'Hinjewadi', 'Swargate'],
    singleSeatAvailable: false
  }
];
