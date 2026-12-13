export type Department = 'Housekeeping' | 'Front Desk' | 'Engineering';
export type TicketStatus = 'Pending' | 'In Progress' | 'Completed';
export type TicketPriority = 'Low' | 'Medium' | 'High';
export type GuestLanguage = 'TH' | 'EN' | 'ZH';
export type NavPage = 'operations' | 'guests' | 'properties' | 'analytics';

export interface GuestSessionRow {
  line_user_id: string;
  hotel_id: string;
  room_number: string;
  guest_name: string | null;
  updated_at: string;
}

export interface HotelRow {
  id: string;
  name: string;
  short_name: string;
  location: string;
  total_rooms: number;
  check_in_time: string;
  check_out_time: string;
  breakfast_hours: string;
  wifi_password: string;
  created_at: string;
}

export interface TicketRow {
  id: string;
  hotel_id: string;
  room_number: string;
  guest_name: string | null;
  guest_message: string;
  language: GuestLanguage | string;
  department: Department | string;
  priority: TicketPriority | string;
  summary: string;
  status: TicketStatus | string;
  source: string;
  line_user_id: string | null;
  rating: number | null;
  created_at: string;
}
