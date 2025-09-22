export interface User {
    id: string;
    email: string;
    password_hash?: string;
    name: string;
    phone?: string;
    date_of_birth?: Date;
    gender?: 'male' | 'female' | 'other';
    address?: string;
    emergency_contact_name?: string;
    emergency_contact_phone?: string;
    profile_image_url?: string;
    email_verified: boolean;
    phone_verified: boolean;
    status: 'active' | 'inactive' | 'suspended';
    created_at: Date;
    updated_at: Date;
    last_login_at?: Date;
}
export interface Institution {
    id: string;
    email: string;
    password_hash?: string;
    name: string;
    business_number: string;
    registration_number?: string;
    description?: string;
    address: string;
    latitude?: number;
    longitude?: number;
    phone: string;
    website_url?: string;
    established_date?: Date;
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
    created_at: Date;
    updated_at: Date;
    approved_at?: Date;
    approved_by?: string;
    services?: InstitutionService[];
    facilities?: InstitutionFacility[];
    images?: InstitutionImage[];
}
export interface InstitutionService {
    id: string;
    institution_id: string;
    service_name: string;
    description?: string;
    price?: number;
    created_at: Date;
}
export interface InstitutionFacility {
    id: string;
    institution_id: string;
    facility_name: string;
    description?: string;
    created_at: Date;
}
export interface InstitutionImage {
    id: string;
    institution_id: string;
    image_url: string;
    image_type: 'general' | 'room' | 'facility' | 'exterior' | 'interior';
    caption?: string;
    display_order: number;
    created_at: Date;
}
export interface Booking {
    id: string;
    user_id: string;
    institution_id: string;
    patient_name: string;
    patient_age?: number;
    patient_gender?: 'male' | 'female';
    patient_condition?: string;
    start_date: Date;
    end_date?: Date;
    room_type?: string;
    special_requests?: string;
    status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'rejected';
    total_amount: number;
    deposit_amount: number;
    payment_status: 'pending' | 'paid' | 'partial' | 'refunded' | 'failed';
    booking_notes?: string;
    cancelled_at?: Date;
    cancelled_by?: string;
    cancellation_reason?: string;
    created_at: Date;
    updated_at: Date;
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
    created_at: Date;
    updated_at: Date;
    user?: Partial<User>;
    institution?: Partial<Institution>;
    reply?: ReviewReply;
}
export interface ReviewReply {
    id: string;
    review_id: string;
    institution_id: string;
    content: string;
    created_at: Date;
    updated_at: Date;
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
    paid_at?: Date;
    refunded_at?: Date;
    refund_amount: number;
    failure_reason?: string;
    metadata?: Record<string, any>;
    created_at: Date;
    updated_at: Date;
}
export interface Lead {
    id: string;
    user_id?: string;
    institution_id: string;
    source: string;
    lead_type: 'inquiry' | 'booking_request' | 'phone_call' | 'visit';
    contact_name?: string;
    contact_phone?: string;
    contact_email?: string;
    message?: string;
    urgency: 'low' | 'normal' | 'high' | 'urgent';
    status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
    assigned_to?: string;
    follow_up_date?: Date;
    notes?: string;
    conversion_date?: Date;
    created_at: Date;
    updated_at: Date;
    user?: User;
    institution?: Institution;
}
export interface AdminUser {
    id: string;
    email: string;
    password_hash?: string;
    name: string;
    role: 'super_admin' | 'admin' | 'moderator';
    permissions: string[];
    status: 'active' | 'inactive';
    last_login_at?: Date;
    created_at: Date;
    updated_at: Date;
    created_by?: string;
}
export interface SupportTicket {
    id: string;
    user_id?: string;
    institution_id?: string;
    ticket_number: string;
    category: string;
    priority: 'low' | 'normal' | 'high' | 'urgent';
    subject: string;
    description: string;
    status: 'open' | 'in_progress' | 'resolved' | 'closed';
    assigned_to?: string;
    resolved_at?: Date;
    created_at: Date;
    updated_at: Date;
    messages?: SupportTicketMessage[];
}
export interface SupportTicketMessage {
    id: string;
    ticket_id: string;
    sender_type: 'user' | 'admin' | 'institution';
    sender_id: string;
    message: string;
    attachments: string[];
    created_at: Date;
}
export interface Notification {
    id: string;
    user_id?: string;
    institution_id?: string;
    type: string;
    title: string;
    message: string;
    read: boolean;
    action_url?: string;
    metadata?: Record<string, any>;
    created_at: Date;
    read_at?: Date;
}
export interface SearchLog {
    id: string;
    user_id?: string;
    search_query?: string;
    filters?: Record<string, any>;
    results_count?: number;
    clicked_result_id?: string;
    session_id?: string;
    ip_address?: string;
    user_agent?: string;
    created_at: Date;
}
export interface AuthRequest {
    email: string;
    password: string;
}
export interface RegisterRequest {
    email: string;
    password: string;
    name: string;
    phone?: string;
}
export interface InstitutionRegisterRequest {
    email: string;
    password: string;
    institutionName: string;
    businessNumber: string;
    address: string;
    phone: string;
    description?: string;
}
export interface AuthResponse {
    success: boolean;
    message: string;
    data: {
        user: Partial<User> | Partial<Institution>;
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
    };
}
export interface APIResponse<T = any> {
    success: boolean;
    message?: string;
    data?: T;
    errors?: string[];
}
//# sourceMappingURL=index.d.ts.map