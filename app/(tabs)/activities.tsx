import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import { Activity } from '../../types/Activity';
import { ActivityService } from '../../services/ActivityService';
import { AudioService } from '../../services/AudioService';
import { useCustomAlert } from '../../hooks/useCustomAlert';
import { CustomAlert } from '../../components/ui/CustomAlert';

const FILTER_OPTIONS = [
  { key: 'all', label: 'Semua' },
  { key: 'today', label: 'Hari Ini' },
  { key: 'upcoming', label: 'Mendatang' },
  { key: 'completed', label: 'Selesai' },
];

export default function ActivitiesScreen() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [filteredActivities, setFilteredActivities] = useState<Activity[]>([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  
  const { showSuccess, showError, showConfirm, alertConfig, visible, hideAlert } = useCustomAlert();

  const loadActivities = useCallback(async () => {
    try {
      const data = await ActivityService.getAllActivities();
      setActivities(data);
    } catch (error) {
      console.error('Error loading activities:', error);
      showError('Error', 'Gagal memuat aktivitas');
    }
  }, [showError]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadActivities();
    setRefreshing(false);
  }, [loadActivities]);

  useFocusEffect(
    useCallback(() => {
      loadActivities();
    }, [loadActivities])
  );

  const filterActivities = useCallback(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    let filtered = [...activities];
    
    switch (activeFilter) {
      case 'today':
        const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        filtered = activities.filter(activity => activity.date === todayString);
        break;
      case 'upcoming':
        filtered = activities.filter(activity => {
          const activityDate = new Date(activity.date + 'T00:00:00');
          return activityDate > today && !activity.isCompleted;
        });
        break;
      case 'completed':
        filtered = activities.filter(activity => activity.isCompleted);
        break;
      default:
        filtered = activities;
    }
    
    setFilteredActivities(filtered.sort((a, b) => new Date(a.date + 'T00:00:00').getTime() - new Date(b.date + 'T00:00:00').getTime()));
  }, [activities, activeFilter]);

  useEffect(() => {
    filterActivities();
  }, [filterActivities]);

  const toggleActivityStatus = async (activityId: string) => {
    try {
      const activity = activities.find(a => a.id === activityId);
      if (activity) {
        // Use the partial update method correctly
        await ActivityService.updateActivity(activityId, { 
          isCompleted: !activity.isCompleted 
        });
        await loadActivities();
        
        if (!activity.isCompleted) {
          // Play success sound for completion
          AudioService.playSuccessSound();
          showSuccess('Selamat!', 'Aktivitas berhasil diselesaikan');
        } else {
          // Play gentle sound for uncompleting
          AudioService.playGentleSound();
          showSuccess('Berhasil!', 'Status aktivitas diperbarui');
        }
      }
    } catch (error) {
      console.error('Error updating activity:', error);
      
      // Play error sound
      AudioService.playErrorSound();
      
      showError('Error', 'Gagal memperbarui status aktivitas');
    }
  };

  const deleteActivity = async (activityId: string) => {
    showConfirm(
      'Hapus Aktivitas',
      'Apakah Anda yakin ingin menghapus aktivitas ini?',
      async () => {
        try {
          await ActivityService.deleteActivity(activityId);
          await loadActivities();
          
          // Play success sound
          AudioService.playSuccessSound();
          
          showSuccess('Berhasil!', 'Aktivitas berhasil dihapus');
        } catch (error) {
          console.error('Error deleting activity:', error);
          
          // Play error sound
          AudioService.playErrorSound();
          
          showError('Error', 'Gagal menghapus aktivitas');
        }
      },
      'Hapus',
      'Batal'
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString + 'T00:00:00'); // Add time to prevent timezone issues
    const now = new Date();
    const nowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dateStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const diffTime = dateStart.getTime() - nowStart.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Hari ini';
    } else if (diffDays === 1) {
      return 'Besok';
    } else if (diffDays === -1) {
      return 'Kemarin';
    } else if (diffDays > 1) {
      return `${diffDays} hari lagi`;
    } else {
      return `${Math.abs(diffDays)} hari yang lalu`;
    }
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':');
    return `${hours}:${minutes}`;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return '#192f6a'; // Dark blue dari tema
      case 'medium':
        return '#3b5998'; // Medium blue dari tema
      case 'low':
        return '#4c669f'; // Light blue dari tema
      default:
        return '#4c669f';
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'Tinggi';
      case 'medium':
        return 'Sedang';
      case 'low':
        return 'Rendah';
      default:
        return priority;
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'work':
        return 'Pekerjaan';
      case 'personal':
        return 'Pribadi';
      case 'health':
        return 'Kesehatan';
      case 'education':
        return 'Pendidikan';
      case 'social':
        return 'Sosial';
      case 'other':
        return 'Lainnya';
      default:
        return category;
    }
  };

  const renderFilterButton = ({ item }: { item: typeof FILTER_OPTIONS[0] }) => {
    const isActive = activeFilter === item.key;
    
    return (
      <TouchableOpacity
        style={[styles.filterButton, isActive && styles.activeFilterButton]}
        onPress={() => setActiveFilter(item.key)}
      >
        {isActive ? (
          <LinearGradient
            colors={['#4c669f', '#3b5998', '#192f6a']}
            style={styles.filterButtonGradient}
          >
            <Text style={[styles.filterButtonText, styles.activeFilterText]}>
              {item.label}
            </Text>
          </LinearGradient>
        ) : (
          <Text style={styles.filterButtonText}>{item.label}</Text>
        )}
      </TouchableOpacity>
    );
  };

  const renderActivity = ({ item }: { item: Activity }) => (
    <View style={styles.activityCard}>
      <LinearGradient
        colors={['#FFFFFF', '#F8F9FA']}
        style={styles.activityGradient}
      >
        <View style={styles.activityContent}>
          <View style={styles.activityHeader}>
            <View style={styles.titleContainer}>
              <View style={styles.titleWithCheck}>
                <Text style={[
                  styles.activityTitle,
                  item.isCompleted && styles.completedTitle
                ]}>
                  {item.title}
                </Text>
                {item.isCompleted && (
                  <View style={styles.checkMark}>
                    <Ionicons name="checkmark-circle" size={20} color="#4c669f" />
                  </View>
                )}
              </View>
              <View style={[
                styles.priorityBadge,
                { backgroundColor: getPriorityColor(item.priority) }
              ]}>
                <Text style={styles.priorityText}>
                  {getPriorityText(item.priority)}
                </Text>
              </View>
            </View>
            
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, styles.completeButton]}
                onPress={() => toggleActivityStatus(item.id)}
              >
                <Ionicons
                  name={item.isCompleted ? "checkmark-circle" : "ellipse-outline"}
                  size={22}
                  color={item.isCompleted ? "#4c669f" : "#4c669f"}
                />
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.actionButton, styles.editButton]}
                onPress={() => router.push(`/edit-activity?id=${item.id}`)}
              >
                <Ionicons name="create-outline" size={18} color="#3b5998" />
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => deleteActivity(item.id)}
              >
                <Ionicons name="trash-outline" size={18} color="#EF4444" />
              </TouchableOpacity>
            </View>
          </View>
          
          {item.description ? (
            <Text style={[
              styles.activityDescription,
              item.isCompleted && styles.completedText
            ]}>
              {item.description}
            </Text>
          ) : null}
          
          <View style={styles.activityMeta}>
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={16} color="#6B7280" />
              <Text style={styles.metaText}>{formatDate(item.date)}</Text>
            </View>
            
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={16} color="#6B7280" />
              <Text style={styles.metaText}>{formatTime(item.time)}</Text>
            </View>

            <View style={styles.metaItem}>
              <Ionicons name="bookmark-outline" size={16} color="#6B7280" />
              <Text style={styles.metaText}>{getCategoryLabel(item.category)}</Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <LinearGradient
        colors={['#4c669f', '#3b5998', '#192f6a']}
        style={styles.emptyIconContainer}
      >
        <Ionicons name="calendar-outline" size={40} color="#FFFFFF" />
      </LinearGradient>
      <Text style={styles.emptyTitle}>Belum ada aktivitas</Text>
      <Text style={styles.emptySubtitle}>
        Tambahkan aktivitas pertama Anda untuk memulai
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Statistics Header */}
      <View style={styles.statsHeader}>
        <LinearGradient
          colors={['#4c669f', '#3b5998', '#192f6a']}
          style={styles.statsGradient}
        >
          <View style={styles.statsContent}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{activities.length}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{activities.filter(a => a.isCompleted).length}</Text>
              <Text style={styles.statLabel}>Selesai</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{activities.filter(a => !a.isCompleted).length}</Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {activities.length > 0 ? Math.round((activities.filter(a => a.isCompleted).length / activities.length) * 100) : 0}%
              </Text>
              <Text style={styles.statLabel}>Progress</Text>
            </View>
          </View>
        </LinearGradient>
      </View>

      <View style={styles.filterContainer}>
        <FlatList
          data={FILTER_OPTIONS}
          renderItem={renderFilterButton}
          keyExtractor={(item) => item.key}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
        />
      </View>
      
      <FlatList
        data={filteredActivities}
        renderItem={renderActivity}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContainer,
          { paddingBottom: 130 } // Space untuk FAB dan tab navigation yang lebih tinggi
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#4c669f']}
            tintColor="#4c669f"
          />
        }
        ListEmptyComponent={renderEmptyState}
      />
      
      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/add-activity')}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={['#4c669f', '#3b5998', '#192f6a']}
          style={styles.fabGradient}
        >
          <Ionicons name="add" size={28} color="#FFFFFF" />
        </LinearGradient>
      </TouchableOpacity>

      {/* Custom Alert */}
      {alertConfig && (
        <CustomAlert
          visible={visible}
          type={alertConfig.type}
          title={alertConfig.title}
          message={alertConfig.message}
          onClose={hideAlert}
          onConfirm={alertConfig.onConfirm}
          confirmText={alertConfig.confirmText}
          cancelText={alertConfig.cancelText}
          showCancel={alertConfig.showCancel}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  statsHeader: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  statsGradient: {
    borderRadius: 16,
    padding: 20,
    shadowColor: '#4c669f',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  statsContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 10,
  },
  filterContainer: {
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  filterList: {
    paddingHorizontal: 20,
  },
  filterButton: {
    marginRight: 12,
    borderRadius: 20,
    overflow: 'hidden',
  },
  activeFilterButton: {
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  filterButtonGradient: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7F8C8D',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  activeFilterText: {
    color: '#FFFFFF',
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingTop: 0,
    paddingBottom: 20,
    flexGrow: 1,
  },
  activityCard: {
    marginHorizontal: 0,
    marginVertical: 8,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  activityGradient: {
    padding: 0,
  },
  activityContent: {
    padding: 20,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleContainer: {
    flex: 1,
    marginRight: 12,
  },
  titleWithCheck: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  activityTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
    color: '#6B7280',
  },
  checkMark: {
    marginLeft: 8,
  },
  priorityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  priorityText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  completeButton: {
    backgroundColor: 'rgba(76, 102, 159, 0.08)', // Lebih subtle
    borderWidth: 0, // Hilangkan border
  },
  editButton: {
    backgroundColor: 'rgba(59, 89, 152, 0.08)', // Lebih subtle
    borderWidth: 0, // Hilangkan border
  },
  deleteButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.08)', // Lebih subtle
    borderWidth: 0, // Hilangkan border
  },
  activityDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
    lineHeight: 20,
  },
  completedText: {
    color: '#9CA3AF',
  },
  activityMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 6,
    fontWeight: '500',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#7F8C8D',
    textAlign: 'center',
    lineHeight: 20,
  },
  fab: {
    position: 'absolute',
    bottom: 110, // Berikan space untuk navigasi tab yang lebih tinggi
    right: 20,
    borderRadius: 28,
    elevation: 8,
    shadowColor: '#4c669f',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  fabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
