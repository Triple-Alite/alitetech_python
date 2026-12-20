export interface SocialLinks {
  x: string;
  linkedin: string;
  instagram: string;
  github: string;
  youtube: string;
}

export interface EventSettings {
  organizer: string;
  eventName: string;
  theme: string;
  dateLabel: string;
  startDateIso: string;
  endDateIso: string;
  locationName: string;
  locationCity: string;
  formatLabel: string;
  targetAudience: string;
  expectedParticipants: number;
  instructorCount: number;
  registrationFeeLabel: string;
  contactEmail: string;
  contactPhone: string;
  registrationUrl: string;
  whatsappGroupUrl: string;
  registrationOpen: boolean;
  scheduleConfirmed: boolean;
  googleMapsUrl: string;
  socialLinks: SocialLinks;
}

export interface LearningOutcome {
  id: string;
  order: number;
  title: string;
  description: string;
}

export interface CurriculumModule {
  id: string;
  day: 1 | 2;
  order: number;
  durationMinutes: number;
  title: string;
  summary: string;
  topics: string[];
  practicalLab: string;
}

export interface ScheduleItem {
  id: string;
  day: 1 | 2;
  order: number;
  timeRange: string;
  session: string;
  description: string;
  facilitator: string;
  isBreak?: boolean;
}

export interface InstructorProfile {
  id: string;
  order: number;
  name: string;
  title: string;
  bio: string;
  skills: string[];
  photoUrl: string;
  isPlaceholder: boolean;
}

export interface FaqItem {
  id: string;
  order: number;
  question: string;
  answer: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  isRead: boolean;
}

export interface WorkshopPayload {
  settings: EventSettings;
  outcomes: LearningOutcome[];
  curriculum: CurriculumModule[];
  schedule: ScheduleItem[];
  instructors: InstructorProfile[];
  faqs: FaqItem[];
}
