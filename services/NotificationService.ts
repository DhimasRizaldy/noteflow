import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { AudioService, SoundType } from './AudioService';

// Konfigurasi notifikasi
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export class NotificationService {
  static async registerForPushNotificationsAsync() {
    let token;

    // Skip push notifications in Expo Go for SDK 53+
    if (__DEV__ && Platform.OS !== 'web') {
      console.log('Skipping push notification registration in Expo Go');
      return 'expo-go-local-only';
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#4c669f',
      });
    }

    if (Device.isDevice) {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== 'granted') {
        console.warn('Gagal mendapatkan izin untuk notifikasi!');
        return null;
      }
      
      try {
        const projectId =
          Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
        if (!projectId) {
          console.log('Project ID not found - using local notifications only');
          return 'local-only';
        }
        token = (
          await Notifications.getExpoPushTokenAsync({
            projectId,
          })
        ).data;
        console.log('Push token:', token);
      } catch (e) {
        console.log('Push token error, using local notifications:', e);
        token = 'local-only';
      }
    } else {
      console.log('Must use physical device for push notifications');
    }

    return token;
  }

  static async scheduleActivityNotification(activityId: string, title: string, body: string, scheduledTime: Date) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: `⏰ ${title}`,
          body: body,
          sound: 'default',
          data: { activityId },
          priority: Notifications.AndroidNotificationPriority.HIGH,
          color: '#4c669f',
        },
        trigger: {
          date: scheduledTime,
        },
      });

      console.log('Notifikasi dijadwalkan dengan ID:', notificationId);
      return notificationId;
    } catch (error) {
      console.error('Error scheduling notification:', error);
      throw error;
    }
  }

  static async cancelNotification(notificationId: string) {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      console.log('Notifikasi dibatalkan:', notificationId);
    } catch (error) {
      console.error('Error canceling notification:', error);
    }
  }

  static async cancelAllNotifications() {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      console.log('Semua notifikasi dibatalkan');
    } catch (error) {
      console.error('Error canceling all notifications:', error);
    }
  }

  static async getAllScheduledNotifications() {
    try {
      const notifications = await Notifications.getAllScheduledNotificationsAsync();
      return notifications;
    } catch (error) {
      console.error('Error getting scheduled notifications:', error);
      return [];
    }
  }

  static createActivityNotificationBody(description?: string) {
    return description 
      ? `${description.length > 50 ? description.substring(0, 50) + '...' : description}`
      : 'Waktunya melakukan aktivitas yang telah dijadwalkan!';
  }

  static parseNotificationTime(dateString: string, timeString: string): Date {
    const [year, month, day] = dateString.split('-').map(Number);
    const [hours, minutes] = timeString.split(':').map(Number);
    
    return new Date(year, month - 1, day, hours, minutes);
  }

  static async scheduleActivityReminder(
    activityId: string, 
    title: string, 
    date: string, 
    time: string, 
    description?: string,
    reminderMinutes = 10 // Default 10 menit sebelum aktivitas
  ) {
    try {
      const activityTime = this.parseNotificationTime(date, time);
      const reminderTime = new Date(activityTime.getTime() - (reminderMinutes * 60 * 1000));
      
      // Jangan jadwalkan jika waktu sudah lewat
      if (reminderTime <= new Date()) {
        console.log('Waktu pengingat sudah lewat, notifikasi tidak dijadwalkan');
        return null;
      }

      const body = this.createActivityNotificationBody(description);
      
      const notificationId = await this.scheduleActivityNotification(
        activityId,
        title,
        `Dalam ${reminderMinutes} menit: ${body}`,
        reminderTime
      );

      return notificationId;
    } catch (error) {
      console.error('Error scheduling activity reminder:', error);
      throw error;
    }
  }

  static async scheduleExactTimeNotification(
    activityId: string, 
    title: string, 
    date: string, 
    time: string, 
    description?: string
  ) {
    try {
      const activityTime = this.parseNotificationTime(date, time);
      
      // Jangan jadwalkan jika waktu sudah lewat
      if (activityTime <= new Date()) {
        console.log('Waktu aktivitas sudah lewat, notifikasi tidak dijadwalkan');
        return null;
      }

      const body = this.createActivityNotificationBody(description);
      
      const notificationId = await this.scheduleActivityNotification(
        activityId,
        title,
        `Saatnya: ${body}`,
        activityTime
      );

      return notificationId;
    } catch (error) {
      console.error('Error scheduling exact time notification:', error);
      throw error;
    }
  }

  static setupNotificationListeners() {
    // Handle notification received while app is running
    const notificationListener = Notifications.addNotificationReceivedListener(notification => {
      console.log('Notification received!', notification);
      // Play notification sound
      AudioService.playNotificationSound();
    });

    // Handle notification tapped/opened
    const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notification tapped!', response);
      const activityId = response.notification.request.content.data?.activityId;
      if (activityId) {
        // You could navigate to activity detail here
        console.log('Navigate to activity:', activityId);
      }
    });

    return {
      notificationListener,
      responseListener,
    };
  }

  static removeNotificationListeners(listeners: any) {
    if (listeners.notificationListener) {
      listeners.notificationListener.remove();
    }
    if (listeners.responseListener) {
      listeners.responseListener.remove();
    }
  }
}
