import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Platform,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { ActivityCategory, Priority } from '@/types/Activity';
import { ActivityService } from '@/services/ActivityService';
import { AudioService } from '@/services/AudioService';
import { router, useLocalSearchParams } from 'expo-router';
import { formatDate, formatTime, getCategoryColor, getPriorityColor } from '@/utils/helpers';
import { CustomAlert } from '@/components/ui/CustomAlert';
import { useCustomAlert } from '@/hooks/useCustomAlert';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function EditActivityScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams();
  const { alertConfig, visible, hideAlert, showSuccess, showError } = useCustomAlert();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [category, setCategory] = useState<ActivityCategory>(ActivityCategory.PERSONAL);
  const [priority, setPriority] = useState<Priority>(Priority.MEDIUM);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingActivity, setLoadingActivity] = useState(true);
  const [enableNotifications, setEnableNotifications] = useState(true);
  const [enableReminder, setEnableReminder] = useState(true);

  const categoryOptions = [
    { value: ActivityCategory.WORK, label: 'Pekerjaan', icon: 'briefcase' },
    { value: ActivityCategory.PERSONAL, label: 'Pribadi', icon: 'home' },
    { value: ActivityCategory.HEALTH, label: 'Kesehatan', icon: 'heart' },
    { value: ActivityCategory.EDUCATION, label: 'Pendidikan', icon: 'book' },
    { value: ActivityCategory.SOCIAL, label: 'Sosial', icon: 'people' },
    { value: ActivityCategory.OTHER, label: 'Lainnya', icon: 'folder' },
  ];

  const priorityOptions = [
    { value: Priority.LOW, label: 'Rendah', icon: 'arrow-down' },
    { value: Priority.MEDIUM, label: 'Sedang', icon: 'remove' },
    { value: Priority.HIGH, label: 'Tinggi', icon: 'arrow-up' },
    { value: Priority.URGENT, label: 'Mendesak', icon: 'warning' },
  ];

  useEffect(() => {
    loadActivity();
  }, [id, loadActivity]);

  const loadActivity = useCallback(async () => {
    if (!id || typeof id !== 'string') {
      showError('Error', 'ID aktivitas tidak valid');
      router.back();
      return;
    }

    try {
      setLoadingActivity(true);
      const activities = await ActivityService.getAllActivities();
      const activity = activities.find(a => a.id === id);
      
      if (!activity) {
        showError('Error', 'Aktivitas tidak ditemukan');
        router.back();
        return;
      }

      setTitle(activity.title);
      setDescription(activity.description || '');
      setCategory(activity.category);
      setPriority(activity.priority);
      
      // Set notification settings based on existing data
      setEnableNotifications(!!activity.notificationId);
      setEnableReminder(!!activity.reminderNotificationId);
      
      // Parse date and time
      const activityDate = new Date(activity.date);
      const [hours, minutes] = activity.time.split(':');
      const activityTime = new Date();
      activityTime.setHours(parseInt(hours), parseInt(minutes));
      
      setDate(activityDate);
      setTime(activityTime);
    } catch (error) {
      console.error('Error loading activity:', error);
      showError('Error', 'Gagal memuat data aktivitas');
      router.back();
    } finally {
      setLoadingActivity(false);
    }
  }, [id, showError]);

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedTime) {
      setTime(selectedTime);
    }
  };

  const validateForm = () => {
    if (!title.trim()) {
      showError('Error', 'Judul aktivitas harus diisi');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm() || !id) return;

    setLoading(true);
    try {
      await ActivityService.updateActivity(
        id as string,
        title.trim(),
        description.trim(),
        formatDate(date),
        formatTime(time),
        category,
        priority,
        enableNotifications,
        enableReminder
      );

      // Play success sound
      AudioService.playSuccessSound();

      showSuccess('Berhasil!', 'Aktivitas berhasil diperbarui', () => {
        router.back();
      });
    } catch (error) {
      console.error('Error updating activity:', error);
      
      // Play error sound
      AudioService.playErrorSound();
      
      showError('Error', 'Gagal memperbarui aktivitas. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  if (loadingActivity) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <LinearGradient
          colors={['#4c669f', '#3b5998', '#192f6a']}
          style={[styles.header, { paddingTop: insets.top + 10 }]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.headerContent}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={24} color="#ffffff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Edit Aktivitas</Text>
            <View style={styles.placeholder} />
          </View>
        </LinearGradient>
        <View style={styles.loadingContent}>
          <Text style={styles.loadingText}>Memuat data aktivitas...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Modern Header with Gradient */}
      <LinearGradient
        colors={['#4c669f', '#3b5998', '#192f6a']}
        style={[styles.header, { paddingTop: insets.top + 10 }]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#ffffff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Aktivitas</Text>
          <View style={styles.placeholder} />
        </View>
      </LinearGradient>

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.form}>
          {/* Title Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Judul Aktivitas *</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Masukkan judul aktivitas"
              placeholderTextColor="#999"
            />
          </View>

          {/* Description Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Deskripsi</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Tambahkan deskripsi (opsional)"
              placeholderTextColor="#999"
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Date and Time */}
          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.half]}>
              <Text style={styles.label}>Tanggal</Text>
              <TouchableOpacity
                style={styles.dateTimeButton}
                onPress={() => setShowDatePicker(true)}
              >
                <Ionicons name="calendar" size={20} color="#4c669f" />
                <Text style={styles.dateTimeText}>
                  {date.toLocaleDateString('id-ID')}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.inputGroup, styles.half]}>
              <Text style={styles.label}>Waktu</Text>
              <TouchableOpacity
                style={styles.dateTimeButton}
                onPress={() => setShowTimePicker(true)}
              >
                <Ionicons name="time" size={20} color="#4c669f" />
                <Text style={styles.dateTimeText}>
                  {formatTime(time)}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Category Selection */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Kategori</Text>
            <View style={styles.optionsGrid}>
              {categoryOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.optionButton,
                    category === option.value && styles.selectedOption,
                    { borderColor: getCategoryColor(option.value) }
                  ]}
                  onPress={() => setCategory(option.value)}
                >
                  <Ionicons 
                    name={option.icon as any} 
                    size={20} 
                    color={category === option.value ? '#ffffff' : getCategoryColor(option.value)} 
                  />
                  <Text style={[
                    styles.optionText,
                    category === option.value && styles.selectedOptionText
                  ]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Priority Selection */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Prioritas</Text>
            <View style={styles.optionsGrid}>
              {priorityOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.optionButton,
                    priority === option.value && styles.selectedOption,
                    { borderColor: getPriorityColor(option.value) }
                  ]}
                  onPress={() => setPriority(option.value)}
                >
                  <Ionicons 
                    name={option.icon as any} 
                    size={20} 
                    color={priority === option.value ? '#ffffff' : getPriorityColor(option.value)} 
                  />
                  <Text style={[
                    styles.optionText,
                    priority === option.value && styles.selectedOptionText
                  ]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Notification Settings */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Pengaturan Notifikasi</Text>
            
            <View style={styles.notificationOption}>
              <View style={styles.notificationInfo}>
                <Ionicons name="notifications" size={20} color="#4c669f" />
                <View style={styles.notificationTexts}>
                  <Text style={styles.notificationTitle}>Notifikasi Tepat Waktu</Text>
                  <Text style={styles.notificationDescription}>
                    Dapatkan notifikasi saat waktu aktivitas tiba
                  </Text>
                </View>
              </View>
              <Switch
                value={enableNotifications}
                onValueChange={(value) => {
                  setEnableNotifications(value);
                  AudioService.playGentleSound();
                }}
                trackColor={{ false: '#e1e5e9', true: '#4c669f' }}
                thumbColor={enableNotifications ? '#ffffff' : '#f4f3f4'}
              />
            </View>

            <View style={styles.notificationOption}>
              <View style={styles.notificationInfo}>
                <Ionicons name="alarm" size={20} color="#4c669f" />
                <View style={styles.notificationTexts}>
                  <Text style={styles.notificationTitle}>Pengingat 10 Menit</Text>
                  <Text style={styles.notificationDescription}>
                    Dapatkan pengingat 10 menit sebelum aktivitas
                  </Text>
                </View>
              </View>
              <Switch
                value={enableReminder}
                onValueChange={(value) => {
                  setEnableReminder(value);
                  AudioService.playGentleSound();
                }}
                trackColor={{ false: '#e1e5e9', true: '#4c669f' }}
                thumbColor={enableReminder ? '#ffffff' : '#f4f3f4'}
              />
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={loading ? ['#cccccc', '#cccccc'] : ['#4c669f', '#3b5998', '#192f6a']}
              style={styles.submitButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              {loading ? (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={styles.submitButtonText}>Menyimpan...</Text>
                </View>
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="save" size={20} color="#ffffff" style={{ marginRight: 8 }} />
                  <Text style={styles.submitButtonText}>Simpan Perubahan</Text>
                </View>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>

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

      {/* Date Picker */}
      {showDatePicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display="default"
          onChange={handleDateChange}
          minimumDate={new Date()}
        />
      )}

      {/* Time Picker */}
      {showTimePicker && (
        <DateTimePicker
          value={time}
          mode="time"
          display="default"
          onChange={handleTimeChange}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    justifyContent: 'center',
  },
  loadingContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  header: {
    paddingBottom: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  form: {
    padding: 20,
    paddingBottom: 40,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e9ecef',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  half: {
    width: '48%',
  },
  dateTimeButton: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e9ecef',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  dateTimeText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 10,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  optionButton: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  selectedOption: {
    backgroundColor: '#4c669f',
  },
  optionText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
    color: '#333',
  },
  selectedOptionText: {
    color: '#ffffff',
  },
  notificationOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  notificationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  notificationTexts: {
    marginLeft: 12,
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  notificationDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
  },
  submitButton: {
    marginTop: 30,
    marginBottom: 20,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#4c669f',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  submitButtonDisabled: {
    shadowOpacity: 0,
    elevation: 0,
  },
  submitButtonGradient: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
