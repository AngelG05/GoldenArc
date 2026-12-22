export type Purpose = "buy" | "rent" | "investment";

export type PropertyType =
  | "plot"
  | "kothi"
  | "builder_floor"
  | "flat"
  | "commercial_sco"
  | "agricultural_land";

export type LocationZone =
  | "Mohali"
  | "Aerocity"
  | "IT City"
  | "New Chandigarh"
  | "Zirakpur"
  | "Kharar"
  | "Panchkula"
  | "Chandigarh";

export type AreaUnit = "Marla" | "Kanal" | "Sq. Yards" | "Sq. Ft." | "Acres";

export type PossessionStatus =
  | "ready_to_move"
  | "under_construction"
  | "new_launch";

export type PropertyStatus = "available" | "sold" | "hidden";

export type LeadType =
  | "site_visit"
  | "brochure_download"
  | "sell_property"
  | "nri_inquiry"
  | "callback";

export type LeadStatus = "new" | "contacted" | "closed";

export interface NearbyLandmark {
  name: string;
  distance: string;
}

export interface SiteSettings {
  id: number;
  business_name: string | null;
  tagline: string | null;
  logo_url: string | null;
  phone_number: string | null;
  whatsapp_number: string | null;
  notification_email: string | null;
  office_address: string | null;
  office_hours: string | null;
  office_map_embed_url: string | null;
  rera_number: string | null;
  about_content: string | null;
  nri_content: string | null;
  privacy_policy: string | null;
  disclaimer: string | null;
  updated_at: string | null;
}

export interface Property {
  id: string;
  slug: string;
  title: string;
  purpose: Purpose;
  property_type: PropertyType;
  location_zone: LocationZone;
  address_detail: string | null;
  price_inr: number | null;
  price_display: string | null;
  area_value: number | null;
  area_unit: AreaUnit | null;
  bedrooms: number | null;
  bathrooms: number | null;
  facing: string | null;
  road_width: string | null;
  possession_status: PossessionStatus | null;
  approval_status: string | null;
  rera_number: string | null;
  description: string | null;
  highlights: string[] | null;
  images: string[] | null;
  video_url: string | null;
  floor_plan_url: string | null;
  brochure_url: string | null;
  google_maps_embed_url: string | null;
  nearby_landmarks: NearbyLandmark[] | null;
  is_featured: boolean;
  status: PropertyStatus;
  created_at: string;
}

export interface Lead {
  id: string;
  lead_type: LeadType;
  name: string;
  phone: string;
  email: string | null;
  property_id: string | null;
  budget_or_requirement: string | null;
  sell_property_details: string | null;
  status: LeadStatus;
  created_at: string;
}

export interface Testimonial {
  id: string;
  client_name: string;
  client_location: string | null;
  rating: number;
  review_text: string;
  is_published: boolean;
  created_at: string;
}

