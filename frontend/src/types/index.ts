// Frontend Types for Silver Platform

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  date_of_birth?: string;
  gender?: 'male' | 'female' | 'other';
  address?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  profile_image_url?: string;
  email_verified: boolean;
  phone_verified: boolean;
  status: 'active' | 'inactive' | 'suspended';
  created_at: string;
  updated_at: string;
  last_login_at?: string;
}

export interface Institution {
  id: string;
  email: string;
  name: string;
  business_number: string;
  registration_number?: string;
  description?: string;
  address: string;
  latitude?: number;
  longitude?: number;
  phone: string;
  website_url?: string;
  established_date?: string;
  total_beds: number;
  available_beds: number;
  price_range_min?: number;
  price_range_max?: number;
  rating: number;
  review_count: number;
  profile_image_url?: string;
  license_document_url?: string;
  business_license_url?: string;
  status: 'pending' | 'approved' | 'rejected' | 'suspended' | 'inactive';
  verified: boolean;
  featured: boolean;
  created_at: string;
  updated_at: string;
  approved_at?: string;
  approved_by?: string;
  // Relations
  services?: InstitutionService[];
  facilities?: InstitutionFacility[];
  images?: InstitutionImage[];
  distance?: string; // For search results
}

export interface InstitutionService {
  id: string;
  institution_id: string;
  service_name: string;
  description?: string;
  price?: number;
  created_at: string;
}

export interface InstitutionFacility {
  id: string;
  institution_id: string;
  facility_name: string;
  description?: string;
  created_at: string;
}

export interface InstitutionImage {
  id: string;
  institution_id: string;
  image_url: string;
  image_type: 'general' | 'room' | 'facility' | 'exterior' | 'interior';
  caption?: string;
  display_order: number;
  created_at: string;
}

export interface Booking {
  id: string;
  user_id: string;
  institution_id: string;
  patient_name: string;
  patient_age?: number;
  patient_gender?: 'male' | 'female';
  patient_condition?: string;
  start_date: string;
  end_date?: string;
  room_type?: string;
  special_requests?: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'rejected';
  total_amount: number;
  deposit_amount: number;
  payment_status: 'pending' | 'paid' | 'partial' | 'refunded' | 'failed';
  booking_notes?: string;
  cancelled_at?: string;
  cancelled_by?: string;
  cancellation_reason?: string;
  created_at: string;
  updated_at: string;
  // Relations
  user?: User;
  institution?: Institution;
  payments?: Payment[];
}

export interface Review {
  id: string;
  booking_id: string;
  user_id: string;
  institution_id: string;
  rating: number;
  title?: string;
  content: string;
  pros?: string;
  cons?: string;
  would_recommend?: boolean;
  verified_stay: boolean;
  helpful_count: number;
  status: 'active' | 'hidden' | 'reported' | 'deleted';
  created_at: string;
  updated_at: string;
  // Relations
  user?: Partial<User>;
  institution?: Partial<Institution>;
  reply?: ReviewReply;
}

export interface ReviewReply {
  id: string;
  review_id: string;
  institution_id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  booking_id: string;
  user_id: string;
  payment_method: string;
  payment_gateway: string;
  gateway_transaction_id?: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled' | 'refunded';
  paid_at?: string;
  refunded_at?: string;
  refund_amount: number;
  failure_reason?: string;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

// Request/Response Types
export interface AuthRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  passwordConfirm: string;
  name: string;
  phone?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    accessToken: string;
    refreshToken: string;
  };
}

export interface SearchFilters {
  location?: string;
  priceMin?: number;
  priceMax?: number;
  services?: string[];
  facilities?: string[];
  rating?: number;
  verified?: boolean;
}

export interface SearchRequest {
  query?: string;
  location?: string;
  filters?: SearchFilters;
  page?: number;
  limit?: number;
  sortBy?: 'rating' | 'price' | 'distance' | 'reviews';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginationResponse<T> {
  success: boolean;
  data: {
    items: T[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalItems: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
    filters?: {
      locations: string[];
      services: string[];
      facilities: string[];
      priceRanges: Array<{
        label: string;
        min: number;
        max: number;
      }>;
    };
  };
}

export interface APIResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: string[];
}

// Form Types
export interface BookingFormData {
  patient_name: string;
  patient_age?: number;
  patient_gender?: 'male' | 'female';
  patient_condition?: string;
  start_date: string;
  end_date?: string;
  room_type?: string;
  special_requests?: string;
}

export interface ReviewFormData {
  rating: number;
  title?: string;
  content: string;
  pros?: string;
  cons?: string;
  would_recommend?: boolean;
}

export interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  message: string;
  institution_id?: string;
}

// UI Types
export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
}

export interface Modal {
  id: string;
  type: 'confirm' | 'alert' | 'custom';
  title: string;
  message?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  component?: React.ComponentType;
}

// Store Types
export interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: AuthRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

export interface SearchStore {
  query: string;
  filters: SearchFilters;
  results: Institution[];
  isLoading: boolean;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  setQuery: (query: string) => void;
  setFilters: (filters: SearchFilters) => void;
  search: () => Promise<void>;
  loadMore: () => Promise<void>;
  reset: () => void;
}

export interface BookingStore {
  bookings: Booking[];
  isLoading: boolean;
  createBooking: (data: BookingFormData & { institution_id: string }) => Promise<void>;
  getBookings: () => Promise<void>;
  cancelBooking: (bookingId: string, reason: string) => Promise<void>;
}
