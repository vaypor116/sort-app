export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  user_type: 'skill' | 'seller' | 'brand';
  primary_skill: string | null;
  instagram: string | null;
  sort_score: number;
  exchanges_completed: number;
  created_at: string;
}

export interface Offer {
  id: string;
  owner_id: string;
  brand_name: string;
  category: string;
  needs: string;
  offering: string;
  offering_desc: string | null;
  skills_needed: string[];
  status: 'open' | 'closed' | 'completed';
  created_at: string;
  owner?: Profile;
  applications?: Application[];
  application_count?: number;
}

export interface Application {
  id: string;
  offer_id: string;
  applicant_id: string;
  message: string | null;
  status: 'pending' | 'accepted' | 'rejected' | 'completed';
  created_at: string;
  applicant?: Profile;
  offer?: Offer;
}

export const skillsList = [
  "Graphic Design", "Video Editing", "Social Media", "Copywriting",
  "Photography", "Web Development", "Motion Graphics", "Content Creation",
  "UI/UX Design", "Illustration", "Brand Identity", "Sound Design",
  "Animation", "SEO", "Email Marketing", "Data Analysis",
  "Teaching/Tutoring", "Translation", "Voice Over", "Music Production",
];

export const categories = ["Beauty & Skincare", "Education", "Fashion", "Tech Education", "Food & Hospitality", "Real Estate", "Other"];
