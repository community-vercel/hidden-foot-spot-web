export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

export interface AppUser {
  id: string;
  email: string;
  full_name: string;
  role: 'customer' | 'owner' | 'admin' | string;
  phone?: string | null;
  status?: string;
  preferred_language?: string;
  avatar_url?: string | null;
  email_verified_at?: string | null;
  created_at?: string | null;
}

export interface Cuisine {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  icon_url?: string | null;
  sort_order?: number;
  is_active?: boolean;
}

export interface AppLanguage {
  code: string;
  name: string;
  native_name?: string | null;
  is_default?: boolean;
  is_active?: boolean;
}

export interface ContentBlock {
  key: string;
  title?: string | null;
  content?: string | null;
  image_url?: string | null;
}

export interface HomeData {
  content?: Record<string, ContentBlock>;
  featured_restaurants?: Restaurant[];
  upcoming_events?: EventItem[];
  cuisines?: Cuisine[];
}

export interface OpeningHour {
  day_of_week: number;
  open_time?: string | null;
  close_time?: string | null;
  is_closed?: boolean;
}

export interface ReservationSettings {
  is_enabled?: boolean;
  slot_duration_minutes?: number;
  max_guests_per_slot?: number;
  max_tables_per_slot?: number;
  capacity_basis?: string;
  pending_blocks_capacity?: boolean;
  min_notice_hours?: number;
  advance_booking_days?: number;
  max_party_size?: number;
  auto_confirm?: boolean;
}

export interface RestaurantPhoto {
  id: string;
  url: string;
  caption?: string | null;
  category?: string;
  sort_order?: number;
  moderation_status?: string;
  source?: string;
  submitted_by?: string | null;
}

export interface TastingMenuCourse {
  id?: string;
  name: string;
  description?: string | null;
  course_type?: string;
  sort_order?: number;
  is_optional?: boolean;
  dietary_notes?: string | null;
}

export interface TastingMenu {
  id: string;
  name: string;
  description?: string | null;
  price_vnd?: number;
  currency?: string;
  welcome_drink_included?: boolean;
  welcome_drink_description?: string | null;
  is_active?: boolean;
  available_days?: number[];
  available_from?: string | null;
  available_until?: string | null;
  min_guests?: number;
  max_guests?: number;
  dietary_notes?: string | null;
  courses?: TastingMenuCourse[];
}

export interface MenuItem {
  id: string;
  name: string;
  description?: string | null;
  price?: number | string | null;
  currency?: string;
  image_url?: string | null;
  is_available?: boolean;
  is_featured?: boolean;
  is_signature?: boolean;
  is_vegetarian?: boolean;
  is_vegan?: boolean;
  is_gluten_free?: boolean;
  is_nut_free?: boolean;
  dietary_notes?: string | null;
  sort_order?: number;
  category_id?: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  description?: string | null;
  sort_order?: number;
  is_active?: boolean;
  items?: MenuItem[];
}

export interface Completion {
  percentage: number;
  completed: number;
  total: number;
  missing?: string[];
  is_complete?: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  slug?: string | null;
  description?: string | null;
  country_of_origin?: string | null;
  address_line?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  postal_code?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  google_maps_url?: string | null;
  google_place_id?: string | null;
  google_rating?: number | string | null;
  google_review_count?: number | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  price_range?: string | null;
  cover_image_url?: string | null;
  status?: string;
  rejection_reason?: string | null;
  is_featured?: boolean;
  reservation_enabled?: boolean;
  social_facebook_url?: string | null;
  social_instagram_url?: string | null;
  social_tiktok_url?: string | null;
  viral_video_urls?: string[];
  influencer_review_urls?: string[];
  best_photo_spot?: string | null;
  signature_dish_id?: string | null;
  signature_dish?: MenuItem | null;
  creator_table_available?: boolean;
  creator_table_conditions?: string | null;
  x_factors?: string[];
  whatsapp_number?: string | null;
  zalo_number?: string | null;
  payment_mode?: string;
  owner_id?: string | null;
  owner_name?: string | null;
  cuisines?: Cuisine[];
  photo_count?: number | null;
  dish_count?: number | null;
  is_favorite?: boolean | null;
  distance_km?: number | null;
  photos?: RestaurantPhoto[];
  opening_hours?: OpeningHour[];
  reservation_settings?: ReservationSettings | null;
  menu?: MenuCategory[];
  tasting_menus?: TastingMenu[];
  upcoming_events?: EventItem[];
  completion?: Completion | null;
}

export interface AvailabilitySlot {
  time: string;
  booked: number;
  remaining: number;
  is_available: boolean;
  reason?: string | null;
}

export interface Availability {
  date: string;
  is_open: boolean;
  reservations_enabled: boolean;
  opening_time?: string | null;
  closing_time?: string | null;
  settings?: ReservationSettings | null;
  slots?: AvailabilitySlot[];
  reason?: string | null;
}

export interface Reservation {
  id: string;
  code?: string | null;
  customer_id?: string | null;
  restaurant_id: string;
  reservation_date?: string | null;
  reservation_time?: string | null;
  party_size?: number;
  tables_count?: number;
  special_request?: string | null;
  status?: string;
  owner_note?: string | null;
  restaurant_name?: string | null;
  restaurant_slug?: string | null;
  restaurant_cover_image_url?: string | null;
  restaurant_city?: string | null;
  restaurant_country?: string | null;
  restaurant_phone?: string | null;
  customer_name?: string | null;
  customer_email?: string | null;
  customer_phone?: string | null;
  created_at?: string | null;
}

export interface TicketType {
  id: string;
  name: string;
  description?: string | null;
  price?: number | string;
  currency?: string;
  quantity_total?: number;
  quantity_sold?: number;
  quantity_remaining?: number;
  is_active?: boolean;
  sort_order?: number;
}

export interface EventItem {
  id: string;
  restaurant_id: string;
  title: string;
  slug?: string | null;
  description?: string | null;
  cover_image_url?: string | null;
  event_date?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  status?: string;
  restaurant_name?: string | null;
  restaurant_slug?: string | null;
  restaurant_city?: string | null;
  restaurant_country?: string | null;
  restaurant_cover_image_url?: string | null;
  restaurant_google_maps_url?: string | null;
  min_price?: number | string | null;
  max_price?: number | string | null;
  tickets_remaining?: number | null;
  tickets_sold?: number | null;
  ticket_types?: TicketType[];
  booking_count?: number | null;
}

export interface BookingItem {
  ticket_name?: string;
  name?: string;
  quantity: number;
  unit_price?: number | string | null;
}

export interface EventBooking {
  id: string;
  code?: string | null;
  event_id: string;
  status?: string;
  total_amount?: number | string;
  currency?: string;
  special_request?: string | null;
  owner_note?: string | null;
  event_title?: string | null;
  event_slug?: string | null;
  event_date?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  event_cover_image_url?: string | null;
  restaurant_id?: string | null;
  restaurant_name?: string | null;
  restaurant_slug?: string | null;
  customer_name?: string | null;
  customer_email?: string | null;
  customer_phone?: string | null;
  items?: BookingItem[];
  created_at?: string | null;
}

export interface OwnerDashboard {
  restaurant?: Restaurant;
  completion?: Completion | null;
  menu?: { categories?: number; items?: number; photos?: number };
  reservations?: Record<string, number>;
  event_bookings?: Record<string, number>;
  upcoming_reservations?: Reservation[];
}
