export interface StatItem {
  label: string;
  value: number;
  suffix: string;
}

export interface SiteSettings {
  academy_name: string;
  academy_short: string;
  tagline: string;
  hero_headline: string;
  hero_subheadline: string;
  hero_image: string;
  hero_video_url: string;
  about_title: string;
  about_story: string;
  about_mission: string;
  about_vision: string;
  about_philosophy: string;
  about_achievements: string;
  about_image: string;
  stats: string;
  contact_address: string;
  contact_phone: string;
  contact_email: string;
  whatsapp_number: string;
  opening_hours: string;
  google_maps_embed: string;
  instagram_url: string;
  facebook_url: string;
  instagram_handle: string;
  ai_assistant_enabled: string;
  ai_assistant_greeting: string;
  accent_color: string;
  [key: string]: string;
}

export interface DanceClass {
  id: number;
  title: string;
  slug: string;
  short_description: string;
  full_description: string;
  image_url: string;
  level: string;
  age_group: string;
  duration: string;
  monthly_fee: string;
  featured: number;
  active: number;
  sort_order: number;
}

export interface Instructor {
  id: number;
  name: string;
  specialisation: string;
  experience: string;
  bio: string;
  image_url: string;
  instagram_url: string;
  active: number;
  sort_order: number;
}

export interface TimetableBatch {
  id: number;
  dance_style: string;
  days: string;
  timings: string;
  instructor_name: string;
  age_group: string;
  available_slots: number;
  total_slots: number;
  level: string;
  active: number;
}

export interface GalleryItem {
  id: number;
  title: string;
  category: string;
  image_url: string;
  caption: string;
  featured: number;
  sort_order: number;
}

export interface Testimonial {
  id: number;
  name: string;
  role: string;
  rating: number;
  quote: string;
  is_sample: number;
  active: number;
}

export interface FAQ {
  id: number;
  question: string;
  answer: string;
  sort_order: number;
  active: number;
}

export interface Enquiry {
  id: number;
  student_name: string;
  parent_name: string;
  phone: string;
  email: string;
  preferred_style: string;
  age_group: string;
  preferred_batch: string;
  message: string;
  source: string;
  status: 'New' | 'Contacted' | 'Trial Scheduled' | 'Enrolled' | 'Archived';
  admin_notes: string;
  created_at: string;
}

export interface NewsletterSubscriber {
  id: number;
  email: string;
  created_at: string;
}

export interface BootstrapData {
  settings: SiteSettings;
  classes: DanceClass[];
  instructors: Instructor[];
  batches: TimetableBatch[];
  gallery: GalleryItem[];
  testimonials: Testimonial[];
  faqs: FAQ[];
}
