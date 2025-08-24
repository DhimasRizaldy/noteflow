export interface Activity {
  id: string;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD format
  time: string; // HH:MM format
  category: ActivityCategory;
  priority: Priority;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
  notificationId?: string; // ID notifikasi yang dijadwalkan
  reminderNotificationId?: string; // ID notifikasi pengingat (10 menit sebelum)
}

export enum ActivityCategory {
  WORK = 'work',
  PERSONAL = 'personal',
  HEALTH = 'health',
  EDUCATION = 'education',
  SOCIAL = 'social',
  OTHER = 'other'
}

export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent'
}

export interface ActivityFilter {
  category?: ActivityCategory;
  priority?: Priority;
  isCompleted?: boolean;
  date?: string;
}
