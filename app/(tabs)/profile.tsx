import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { ActivityService } from '@/services/ActivityService';
import { AudioService, SoundType } from '@/services/AudioService';
import { NotificationService } from '@/services/NotificationService';
import { Activity, ActivityCategory, Priority } from '@/types/Activity';

export default function ProfileScreen() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    completionRate: 0,
  });

  const loadStats = useCallback(async () => {
    try {
      const allActivities = await ActivityService.getAllActivities();
      setActivities(allActivities);
      
      const total = allActivities.length;
      const completed = allActivities.filter(a => a.isCompleted).length;
      const pending = total - completed;
      const completionRate = total > 0 ? (completed / total) * 100 : 0;

      setStats({ total, completed, pending, completionRate });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // Reload stats when screen is focused
  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [loadStats])
  );

  const getCategoryStats = () => {
    const categoryCount: Record<string, number> = {};
    activities.forEach(activity => {
      categoryCount[activity.category] = (categoryCount[activity.category] || 0) + 1;
    });
    return categoryCount;
  };

  const clearAllData = () => {
    Alert.alert(
      'Hapus Semua Data',
      'Apakah Anda yakin ingin menghapus semua aktivitas? Tindakan ini tidak dapat dibatalkan.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus Semua',
          style: 'destructive',
          onPress: async () => {
            try {
              for (const activity of activities) {
                await ActivityService.deleteActivity(activity.id);
              }
              await loadStats();
              Alert.alert('Berhasil', 'Semua data telah dihapus.');
            } catch (error) {
              console.error('Error clearing data:', error);
              Alert.alert('Error', 'Gagal menghapus data.');
            }
          },
        },
      ]
    );
  };

  const categoryStats = getCategoryStats();
  const categoryNames = {
    [ActivityCategory.WORK]: 'Pekerjaan',
    [ActivityCategory.PERSONAL]: 'Pribadi',
    [ActivityCategory.HEALTH]: 'Kesehatan',
    [ActivityCategory.EDUCATION]: 'Pendidikan',
    [ActivityCategory.SOCIAL]: 'Sosial',
    [ActivityCategory.OTHER]: 'Lainnya',
  };

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <LinearGradient
        colors={['#4c669f', '#3b5998', '#192f6a']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.profileInfo}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color="#ffffff" />
          </View>
          <Text style={styles.userName}>NoteFlow</Text>
          <Text style={styles.userEmail}>Dashboard Aktifitas</Text>
        </View>
      </LinearGradient>

      {/* Statistics Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total Aktivitas</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.completed}</Text>
          <Text style={styles.statLabel}>Selesai</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.pending}</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
      </View>

      {/* Completion Rate */}
      <View style={styles.completionCard}>
        <Text style={styles.cardTitle}>Tingkat Penyelesaian</Text>
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View 
              style={[styles.progressFill, { width: `${stats.completionRate}%` }]} 
            />
          </View>
          <Text style={styles.progressText}>{Math.round(stats.completionRate)}%</Text>
        </View>
      </View>

      {/* Category Statistics */}
      <View style={styles.categoryCard}>
        <Text style={styles.cardTitle}>Statistik Kategori</Text>
        {Object.entries(categoryStats).map(([category, count]) => (
          <View key={category} style={styles.categoryRow}>
            <Text style={styles.categoryName}>
              {categoryNames[category as ActivityCategory] || category}
            </Text>
            <Text style={styles.categoryCount}>{count}</Text>
          </View>
        ))}
        {Object.keys(categoryStats).length === 0 && (
          <Text style={styles.noDataText}>Belum ada data kategori</Text>
        )}
      </View>

      {/* Sound Test Section */}
      <View style={styles.soundTestCard}>
        <Text style={styles.cardTitle}>🔊 Test Suara Notifikasi</Text>
        <Text style={styles.soundTestDescription}>
          Coba berbagai jenis suara yang digunakan dalam aplikasi
        </Text>
        
        <View style={styles.soundButtonGrid}>
          <TouchableOpacity 
            style={styles.soundButton}
            onPress={() => AudioService.playNotificationSound()}
          >
            <Ionicons name="notifications" size={20} color="#4c669f" />
            <Text style={styles.soundButtonText}>Notifikasi</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.soundButton}
            onPress={() => AudioService.playReminderSound()}
          >
            <Ionicons name="alarm" size={20} color="#4c669f" />
            <Text style={styles.soundButtonText}>Pengingat</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.soundButton}
            onPress={() => AudioService.playSuccessSound()}
          >
            <Ionicons name="checkmark-circle" size={20} color="#4c669f" />
            <Text style={styles.soundButtonText}>Berhasil</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.soundButton}
            onPress={() => AudioService.playGentleSound()}
          >
            <Ionicons name="volume-low" size={20} color="#4c669f" />
            <Text style={styles.soundButtonText}>Lembut</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.soundButton}
            onPress={() => AudioService.playUrgentSound()}
          >
            <Ionicons name="warning" size={20} color="#4c669f" />
            <Text style={styles.soundButtonText}>Mendesak</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.soundButton}
            onPress={() => AudioService.playErrorSound()}
          >
            <Ionicons name="close-circle" size={20} color="#4c669f" />
            <Text style={styles.soundButtonText}>Error</Text>
          </TouchableOpacity>
        </View>
        
        {/* Debug Section */}
        <View style={styles.debugSection}>
          <TouchableOpacity 
            style={styles.debugButton}
            onPress={async () => {
              const notifications = await NotificationService.getAllScheduledNotifications();
              Alert.alert(
                'Notifikasi Terjadwal',
                notifications.length > 0 
                  ? `Ditemukan ${notifications.length} notifikasi:\n\n${notifications.map((n, i) => `${i+1}. ${n.content.title} - ${new Date(n.trigger.value).toLocaleString('id-ID')}`).join('\n')}`
                  : 'Tidak ada notifikasi yang dijadwalkan',
                [{ text: 'OK' }]
              );
            }}
          >
            <Ionicons name="list" size={16} color="#666" />
            <Text style={styles.debugButtonText}>Lihat Notifikasi Terjadwal</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.debugButton, { marginTop: 8, backgroundColor: '#e8f4fd' }]}
            onPress={async () => {
              try {
                // Buat test notification 1 menit dari sekarang
                const now = new Date();
                const testTime = new Date(now.getTime() + 60000); // 1 menit
                const dateStr = testTime.toISOString().split('T')[0];
                const timeStr = testTime.toTimeString().split(' ')[0].substring(0, 5);
                
                await ActivityService.createActivity(
                  'Test Notifikasi',
                  'Ini adalah test untuk memastikan notifikasi berfungsi',
                  dateStr,
                  timeStr,
                  ActivityCategory.OTHER,
                  Priority.MEDIUM,
                  true,
                  true
                );
                
                Alert.alert(
                  'Test Notifikasi Dibuat!',
                  `Notifikasi akan muncul dalam 1 menit (${testTime.toLocaleTimeString('id-ID')})\n\nAnda akan menerima:\n• Pengingat 10 menit sebelumnya (tidak akan muncul karena < 1 menit)\n• Notifikasi tepat waktu`,
                  [{ text: 'OK' }]
                );
              } catch (error) {
                Alert.alert('Error', 'Gagal membuat test notifikasi');
              }
            }}
          >
            <Ionicons name="time" size={16} color="#4c669f" />
            <Text style={[styles.debugButtonText, { color: '#4c669f' }]}>Test Notifikasi (1 Menit)</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* App Info */}
      <View style={styles.appInfo}>
        <Text style={styles.appVersion}>NoteFlow v1.0.0</Text>
        <Text style={styles.appDescription}>
          Aplikasi manajemen aktivitas harian yang modern dan interaktif
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  profileInfo: {
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 5,
  },
  userEmail: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: -20,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginHorizontal: 5,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4c669f',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  completionCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#e5e5e5',
    borderRadius: 4,
    marginRight: 15,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4c669f',
  },
  progressText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4c669f',
  },
  categoryCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  categoryName: {
    fontSize: 16,
    color: '#333',
  },
  categoryCount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4c669f',
  },
  noDataText: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
  },
  settingsCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dataCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingText: {
    fontSize: 16,
    marginLeft: 15,
    color: '#333',
  },
  dangerItem: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  dangerText: {
    color: '#EF4444',
  },
  soundTestCard: {
    backgroundColor: '#ffffff',
    margin: 20,
    marginBottom: 10,
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  soundTestDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    lineHeight: 20,
  },
  soundButtonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  soundButton: {
    width: '48%',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e1e5e9',
  },
  soundButtonText: {
    fontSize: 12,
    color: '#4c669f',
    marginTop: 5,
    fontWeight: '500',
  },
  debugSection: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#e1e5e9',
  },
  debugButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e1e5e9',
  },
  debugButtonText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    fontWeight: '500',
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  appVersion: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4c669f',
    marginBottom: 5,
  },
  appDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});
