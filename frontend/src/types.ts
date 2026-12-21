export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';

export interface CarService {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
  priceInr: number;
  durationMinutes: number;
  active: boolean;
}

export interface VehicleTypeOption {
  code: 'HATCHBACK' | 'SEDAN' | 'SUV' | 'LUXURY';
  label: string;
  priceMultiplier: number;
}

export interface BookingOptions {
  businessName: string;
  whatsappNumber: string;
  whatsappIsPlaceholder: boolean;
  openingTime: string;
  closingTime: string;
  slotMinutes: number;
  workingDays: string[];
  vehicleTypes: VehicleTypeOption[];
}

export interface AvailabilityResponse {
  date: string;
  slots: string[];
}

export interface BookingRequest {
  serviceId: number;
  vehicleType: VehicleTypeOption['code'];
  vehicleModel: string;
  registrationNumber: string;
  customerName: string;
  mobile: string;
  whatsappNumber: string;
  bookingDate: string;
  startTime: string;
  instructions?: string;
}

export interface BookingResponse {
  bookingCode: string;
  customerName: string;
  mobile: string;
  vehicleType: VehicleTypeOption['code'];
  vehicleModel: string;
  registrationNumber: string;
  serviceName: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  price: number;
  status: BookingStatus;
  instructions: string | null;
}

export interface AdminBooking extends BookingResponse {
  id: number;
  createdAt: string;
  whatsappNumber: string;
}

export interface DashboardStats {
  totalBookings: number;
  todayBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  completedBookings: number;
  totalRevenue: number;
  todayRevenue: number;
}

export interface UnavailableDate {
  id: number;
  date: string;
  reason: string | null;
}

export interface BusinessSettings {
  businessName: string;
  whatsappNumber: string;
  openingTime: string;
  closingTime: string;
  slotMinutes: number;
  maxConcurrentBookings: number;
  workingDays: string[];
  breakStart: string | null;
  breakEnd: string | null;
}
