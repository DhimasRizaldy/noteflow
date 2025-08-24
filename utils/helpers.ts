import { ActivityCategory, Priority } from '../types/Activity';

export const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const formatTime = (date: Date): string => {
  return date.toTimeString().split(' ')[0].substring(0, 5);
};

export const formatDisplayDate = (dateString: string): string => {
  const date = new Date(dateString);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (formatDate(date) === formatDate(today)) {
    return 'Hari Ini';
  } else if (formatDate(date) === formatDate(tomorrow)) {
    return 'Besok';
  } else if (formatDate(date) === formatDate(yesterday)) {
    return 'Kemarin';
  } else {
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
};

export const getCategoryColor = (category: ActivityCategory): string => {
  switch (category) {
    case ActivityCategory.WORK:
      return '#3B82F6'; // Blue
    case ActivityCategory.PERSONAL:
      return '#10B981'; // Green
    case ActivityCategory.HEALTH:
      return '#EF4444'; // Red
    case ActivityCategory.EDUCATION:
      return '#8B5CF6'; // Purple
    case ActivityCategory.SOCIAL:
      return '#F59E0B'; // Yellow
    case ActivityCategory.OTHER:
      return '#6B7280'; // Gray
    default:
      return '#6B7280';
  }
};

export const getPriorityColor = (priority: Priority): string => {
  switch (priority) {
    case Priority.LOW:
      return '#10B981'; // Green
    case Priority.MEDIUM:
      return '#F59E0B'; // Yellow
    case Priority.HIGH:
      return '#EF4444'; // Red
    case Priority.URGENT:
      return '#DC2626'; // Dark Red
    default:
      return '#6B7280';
  }
};

export const getCategoryIcon = (category: ActivityCategory): string => {
  switch (category) {
    case ActivityCategory.WORK:
      return 'briefcase';
    case ActivityCategory.PERSONAL:
      return 'home';
    case ActivityCategory.HEALTH:
      return 'heart';
    case ActivityCategory.EDUCATION:
      return 'book';
    case ActivityCategory.SOCIAL:
      return 'users';
    case ActivityCategory.OTHER:
      return 'folder';
    default:
      return 'folder';
  }
};

export const getPriorityIcon = (priority: Priority): string => {
  switch (priority) {
    case Priority.LOW:
      return 'arrow-down';
    case Priority.MEDIUM:
      return 'minus';
    case Priority.HIGH:
      return 'arrow-up';
    case Priority.URGENT:
      return 'alert-triangle';
    default:
      return 'minus';
  }
};
