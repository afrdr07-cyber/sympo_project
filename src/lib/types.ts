export type UserRole = 'participant' | 'event-coordinator' | 'admin' | 'super-admin';

export interface AppUser {
  uid: string;
  email: string;
  displayName?: string;
  name?: string;
  photoURL?: string;
  photo?: string;
  phone?: string;
  college?: string;
  department?: string;
  year?: string;
  role: UserRole;
  emailVerified: boolean;
  allowedEventIds: string[];
  registeredEvents?: string[];
  certificateIds?: string[];
  paymentStatus?: 'pending' | 'verified' | 'rejected' | 'none';
  attendance?: Record<string, string>;
  createdAt?: unknown;
  lastLogin?: unknown;
  verified?: boolean;
}

export type EventCategory = 'technical' | 'non-technical' | 'quiz' | 'competition' | 'aptitude' | 'written';

export type QuizEventCategory = 'technical' | 'non-technical' | 'quiz' | 'aptitude' | 'written';
export type QuizQuestionType = 'mcq' | 'true-false' | 'fill-in' | 'short-answer';

export interface QuizEvent {
  id?: string;
  title: string;
  description?: string;
  category: QuizEventCategory;
  assignedTrack?: 'technical' | 'non-technical';
  registrationOpen?: boolean;
  timerSeconds: number;
  totalQuestions: number;
  passingMarks: number;
  negativeMark: number;
  shuffleQuestions?: boolean;
  shuffleOptions?: boolean;
  autoSubmitOnTimeout?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QuizQuestion {
  id?: string;
  eventId: string;
  prompt: string;
  type: QuizQuestionType;
  options?: string[];
  answer: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  tags?: string[];
  marks: number;
  aiGenerated?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QuizAnswerRecord {
  questionId: string;
  response: string;
  score: number;
  correct: boolean;
  flagged?: boolean;
}

export interface QuizAttempt {
  id?: string;
  eventId: string;
  userId: string;
  userName: string;
  questionOrder: string[];
  optionOrder?: Record<string, string[]>;
  answers: QuizAnswerRecord[];
  startedAt: unknown;
  submittedAt?: unknown;
  completedAt?: unknown;
  status: 'in-progress' | 'submitted' | 'auto-submitted' | 'graded';
  score: number;
  percentage: number;
  passed: boolean;
  timeTakenSeconds?: number;
  totalQuestions: number;
  questionSeed?: string;
  navigationIndex?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QuizSummary {
  userId: string;
  userName: string;
  score: number;
  percentage: number;
  passed: boolean;
  submittedAt?: unknown;
  status: string;
}

export interface EventCard {
  id: string;
  title: string;
  category: EventCategory;
  startsAt: string;
  location: string;
  capacity: number;
  availableSeats?: number;
  fee: number;
  status: 'open' | 'closed' | 'sold-out';
  registrationOpen?: boolean;
  registrationDeadline?: string;
  waitingListEnabled?: boolean;
  prize?: string;
  imageUrl?: string;
  poster?: string;
  venue?: string;
  description?: string;
  rules?: string[];
  coordinator?: {
    name: string;
    phone: string;
    email?: string;
  };
  teamSize?: {
    min: number;
    max: number;
  };
  certificateTemplate?: string;
  qrCode?: string;
  faqs?: Array<{ question: string; answer: string }>;
  archived?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RegistrationRecord {
  registrationId: string;
  userId: string;
  participantName: string;
  email: string;
  phone: string;
  college: string;
  department: string;
  year: string;
  gender: string;
  emergencyContact: string;
  additionalNotes?: string;
  selectedEventIds: string[];
  teamMembers?: string;
  paymentStatus: 'pending' | 'verified' | 'rejected';
  status: 'registered' | 'confirmed' | 'cancelled' | 'suspended';
  isSuspended?: boolean;
  createdAt: unknown;
  updatedAt?: unknown;
}

export type PaymentStatus = 'pending' | 'verified' | 'rejected';

export interface PaymentRecord {
  paymentId: string;
  registrationId: string;
  userId: string;
  participantName: string;
  email: string;
  eventIds: string[];
  amount: number;
  transactionId: string;
  screenshotUrl?: string;
  status: PaymentStatus;
  rejectionReason?: string;
  createdAt: unknown;
  updatedAt?: unknown;
}

export type AnnouncementTarget = 'all' | 'technical' | 'non-technical' | 'selected-event';

export interface AnnouncementRecord {
  announcementId: string;
  title: string;
  message: string;
  target: AnnouncementTarget;
  targetEventId?: string;
  scheduledAt?: unknown;
  createdAt: unknown;
  updatedAt?: unknown;
}

export type NotificationDelivery = 'email' | 'dashboard' | 'reminder';

export interface NotificationRecord {
  notificationId: string;
  title: string;
  message: string;
  type: NotificationDelivery;
  category: 'registration' | 'payment' | 'event' | 'certificate' | 'winner';
  target: AnnouncementTarget;
  scheduledAt?: unknown;
  createdAt: unknown;
  sentAt?: unknown;
}

export type AttendanceStatus = 'present' | 'absent' | 'late';

export interface AttendanceEntry {
  registrationId: string;
  userId: string;
  participantName: string;
  status: AttendanceStatus;
  updatedAt: unknown;
  eventId?: string;
  eventDate?: string;
  timestamp?: unknown;
}

export interface AttendanceRecord {
  attendanceId: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  entries: AttendanceEntry[];
  createdAt: unknown;
  updatedAt?: unknown;
}

export type WinnerPosition = 'first' | 'second' | 'third';

export interface WinnerPlacement {
  userId: string;
  registrationId?: string;
  participantName: string;
  position: WinnerPosition;
  score?: number;
  certificateId?: string;
  certificateTemplateId?: string;
}

export interface WinnerRecord {
  eventId: string;
  published?: boolean;
  generatedAt?: unknown;
  updatedAt?: unknown;
  first?: WinnerPlacement;
  second?: WinnerPlacement;
  third?: WinnerPlacement;
}

export interface PlatformSettings {
  maxEventsPerParticipant: number;
  paymentEnabled: boolean;
  defaultFee: number;
  upiId: string;
  upiQrCodeUrl?: string;
  paymentInstructions: string;
  eventFeeOverrides?: Record<string, number>;
  siteName?: string;
  logoUrl?: string;
  startDate?: string;
  endDate?: string;
  theme?: 'light' | 'dark';
  securityLockdown?: boolean;
}
