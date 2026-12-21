export interface PersonalInfo {
  id: number;
  name: string;
  tagline: string;
  tagline_suffix: string;
  description: string;
  role: string;
  email: string;
  phone: string | null;
  location: string;
  availability: string;
  availability_status: "open" | "booked" | "closed";
  avatar_url: string | null;
  social: {
    github?: string;
    twitter?: string;
    linkedin?: string;
    whatsapp?: string;
  };
  locale: string;
}

export interface Skill {
  id: string;
  name: string;
  level: number;
  order: number;
  icon_url: string | null;
  icon_url_dark: string | null;
}

export interface ExperienceEntry {
  id: string;
  role_title: string;
  company: string;
  /** Added by 20261030000000. Null when the company has no public site. */
  company_url: string | null;
  employment_type: string;
  start_date: string;
  end_date: string;
  body: string;
  bullets: string[];
  icon_shape: string | null;
  sort_order: number;
}

export interface EducationEntry {
  id: string;
  year: string;
  degree: string;
  school: string;
  description: string;
  order: number;
}

export interface Certification {
  id: string;
  title: string;
  order: number;
  /**
   * Added by migration 20260714020000. Both text columns are `not null
   * default ''`, so they are always present but frequently empty — every row
   * currently has an empty `issued_date`. Render them conditionally.
   */
  issuer: string;
  issued_date: string;
  link_url: string | null;
}

export interface Language {
  id: string;
  name: string;
  proficiency: string;
  flag_code: string;
  sort_order: number;
}

export interface SiteSection {
  key: string;
  label: string;
  visible: boolean;
  sort_order: number;
}

export interface Recommendation {
  id: string;
  name: string;
  role_title: string;
  quote: string;
  avatar_url: string | null;
  link_url: string | null;
  sort_order: number;
}
