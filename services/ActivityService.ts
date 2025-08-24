import AsyncStorage from '@react-native-async-storage/async-storage';
import { Activity, ActivityCategory, Priority } from '../types/Activity';
import { NotificationService } from './NotificationService';

const ACTIVITIES_KEY = '@noteflow_activities';

// Simple UUID generator using expo-crypto
const generateUUID = (): string => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export class ActivityService {
  static async getAllActivities(): Promise<Activity[]> {
    try {
      const activitiesJson = await AsyncStorage.getItem(ACTIVITIES_KEY);
      return activitiesJson ? JSON.parse(activitiesJson) : [];
    } catch (error) {
      console.error('Error getting activities:', error);
      return [];
    }
  }

  static async getActivitiesByDate(date: string): Promise<Activity[]> {
    try {
      const activities = await this.getAllActivities();
      return activities.filter(activity => activity.date === date);
    } catch (error) {
      console.error('Error getting activities by date:', error);
      return [];
    }
  }

  static async createActivity(
    title: string,
    description: string,
    date: string,
    time: string,
    category: ActivityCategory,
    priority: Priority,
    enableNotifications: boolean = true,
    enableReminder: boolean = true
  ): Promise<Activity> {
    try {
      const newActivity: Activity = {
        id: generateUUID(),
        title,
        description,
        date,
        time,
        category,
        priority,
        isCompleted: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Jadwalkan notifikasi
      try {
        let notificationId: string | null = null;
        let reminderNotificationId: string | null = null;

        // Notifikasi tepat waktu
        if (enableNotifications) {
          notificationId = await NotificationService.scheduleExactTimeNotification(
            newActivity.id,
            title,
            date,
            time,
            description
          );
        }
        
        // Notifikasi pengingat 10 menit sebelumnya
        if (enableReminder) {
          reminderNotificationId = await NotificationService.scheduleActivityReminder(
            newActivity.id,
            title,
            date,
            time,
            description,
            10
          );
        }

        if (notificationId) {
          newActivity.notificationId = notificationId;
        }
        
        if (reminderNotificationId) {
          newActivity.reminderNotificationId = reminderNotificationId;
        }
      } catch (notificationError) {
        console.warn('Failed to schedule notifications:', notificationError);
      }

      const activities = await this.getAllActivities();
      activities.push(newActivity);
      await AsyncStorage.setItem(ACTIVITIES_KEY, JSON.stringify(activities));
      
      return newActivity;
    } catch (error) {
      console.error('Error creating activity:', error);
      throw error;
    }
  }

  static async updateActivity(id: string, updates: Partial<Activity>): Promise<Activity | null>;
  static async updateActivity(
    id: string,
    title: string,
    description: string,
    date: string,
    time: string,
    category: ActivityCategory,
    priority: Priority,
    enableNotifications?: boolean,
    enableReminder?: boolean
  ): Promise<Activity | null>;
  static async updateActivity(
    id: string,
    titleOrUpdates: string | Partial<Activity>,
    description?: string,
    date?: string,
    time?: string,
    category?: ActivityCategory,
    priority?: Priority,
    enableNotifications?: boolean,
    enableReminder?: boolean
  ): Promise<Activity | null> {
    try {
      const activities = await this.getAllActivities();
      const index = activities.findIndex(activity => activity.id === id);
      
      if (index === -1) {
        return null;
      }

      const oldActivity = activities[index];
      let updates: Partial<Activity>;
      
      if (typeof titleOrUpdates === 'string') {
        // Method called with individual parameters
        updates = {
          title: titleOrUpdates,
          description,
          date,
          time,
          category,
          priority,
        };
      } else {
        // Method called with updates object
        updates = titleOrUpdates;
      }

      // Batalkan notifikasi lama jika ada
      if (oldActivity.notificationId) {
        await NotificationService.cancelNotification(oldActivity.notificationId);
      }
      if (oldActivity.reminderNotificationId) {
        await NotificationService.cancelNotification(oldActivity.reminderNotificationId);
      }

      const updatedActivity = {
        ...oldActivity,
        ...updates,
        updatedAt: new Date().toISOString(),
        notificationId: undefined,
        reminderNotificationId: undefined
      };

      // Jadwalkan notifikasi baru jika waktu atau tanggal berubah atau setting notifikasi tersedia
      if (updates.date || updates.time || updates.title || updates.description || enableNotifications !== undefined || enableReminder !== undefined) {
        try {
          const finalDate = updates.date || oldActivity.date;
          const finalTime = updates.time || oldActivity.time;
          const finalTitle = updates.title || oldActivity.title;
          const finalDescription = updates.description || oldActivity.description;
          
          // Gunakan setting notification yang diberikan, atau default dari data lama
          const shouldEnableNotifications = enableNotifications !== undefined ? enableNotifications : !!oldActivity.notificationId;
          const shouldEnableReminder = enableReminder !== undefined ? enableReminder : !!oldActivity.reminderNotificationId;

          let notificationId: string | null = null;
          let reminderNotificationId: string | null = null;

          // Notifikasi tepat waktu
          if (shouldEnableNotifications) {
            notificationId = await NotificationService.scheduleExactTimeNotification(
              id,
              finalTitle,
              finalDate,
              finalTime,
              finalDescription
            );
          }
          
          // Notifikasi pengingat 10 menit sebelumnya
          if (shouldEnableReminder) {
            reminderNotificationId = await NotificationService.scheduleActivityReminder(
              id,
              finalTitle,
              finalDate,
              finalTime,
              finalDescription,
              10
            );
          }

          if (notificationId) {
            updatedActivity.notificationId = notificationId;
          }
          
          if (reminderNotificationId) {
            updatedActivity.reminderNotificationId = reminderNotificationId;
          }
        } catch (notificationError) {
          console.warn('Failed to schedule notifications:', notificationError);
        }
      }

      activities[index] = updatedActivity;
      await AsyncStorage.setItem(ACTIVITIES_KEY, JSON.stringify(activities));
      return activities[index];
    } catch (error) {
      console.error('Error updating activity:', error);
      throw error;
    }
  }

  static async deleteActivity(id: string): Promise<boolean> {
    try {
      const activities = await this.getAllActivities();
      const activityToDelete = activities.find(activity => activity.id === id);
      
      // Batalkan notifikasi jika ada
      if (activityToDelete) {
        if (activityToDelete.notificationId) {
          await NotificationService.cancelNotification(activityToDelete.notificationId);
        }
        if (activityToDelete.reminderNotificationId) {
          await NotificationService.cancelNotification(activityToDelete.reminderNotificationId);
        }
      }
      
      const filteredActivities = activities.filter(activity => activity.id !== id);
      await AsyncStorage.setItem(ACTIVITIES_KEY, JSON.stringify(filteredActivities));
      return true;
    } catch (error) {
      console.error('Error deleting activity:', error);
      return false;
    }
  }

  static async toggleActivityCompletion(id: string): Promise<Activity | null> {
    try {
      const activities = await this.getAllActivities();
      const activity = activities.find(a => a.id === id);
      
      if (!activity) {
        return null;
      }

      return await this.updateActivity(id, { isCompleted: !activity.isCompleted });
    } catch (error) {
      console.error('Error toggling activity completion:', error);
      throw error;
    }
  }
}
