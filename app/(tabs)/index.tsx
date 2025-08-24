import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { Activity, ActivityCategory, Priority } from "@/types/Activity";
import { ActivityService } from "@/services/ActivityService";
import {
  formatDisplayDate,
  getCategoryColor,
  getPriorityColor,
} from "@/utils/helpers";
import { router } from "expo-router";

export default function HomeScreen() {
  const [todayActivities, setTodayActivities] = useState<Activity[]>([]);
  const [upcomingActivities, setUpcomingActivities] = useState<Activity[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadActivities = useCallback(async () => {
    try {
      const today = new Date();
      const todayStr = `${today.getFullYear()}-${String(
        today.getMonth() + 1
      ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = `${tomorrow.getFullYear()}-${String(
        tomorrow.getMonth() + 1
      ).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`;

      const todayData = await ActivityService.getActivitiesByDate(todayStr);
      const tomorrowData = await ActivityService.getActivitiesByDate(
        tomorrowStr
      );

      setTodayActivities(
        todayData.sort((a, b) => a.time.localeCompare(b.time))
      );
      setUpcomingActivities(
        tomorrowData.sort((a, b) => a.time.localeCompare(b.time))
      );
    } catch (error) {
      console.error("Error loading activities:", error);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadActivities();
    setRefreshing(false);
  }, [loadActivities]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  // Reload activities when screen is focused (when switching tabs)
  useFocusEffect(
    useCallback(() => {
      loadActivities();
    }, [loadActivities])
  );

  const toggleComplete = async (activityId: string) => {
    try {
      await ActivityService.toggleActivityCompletion(activityId);
      await loadActivities();
    } catch (error) {
      console.error("Error toggling activity:", error);
    }
  };

  const getCompletionStats = () => {
    const completed = todayActivities.filter((a) => a.isCompleted).length;
    const total = todayActivities.length;
    return {
      completed,
      total,
      percentage: total > 0 ? (completed / total) * 100 : 0,
    };
  };

  const stats = getCompletionStats();

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }>
      {/* Header with gradient */}
      <LinearGradient
        colors={["#4c669f", "#3b5998", "#192f6a"]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}>
        <View style={styles.headerContent}>
          <Text style={styles.greeting}>Selamat Datang!</Text>
          <Text style={styles.date}>
            {formatDisplayDate(
              `${new Date().getFullYear()}-${String(
                new Date().getMonth() + 1
              ).padStart(2, "0")}-${String(new Date().getDate()).padStart(
                2,
                "0"
              )}`
            )}
          </Text>
        </View>
      </LinearGradient>

      {/* Progress Card */}
      <View style={styles.progressCard}>
        <Text style={styles.cardTitle}>Progress Hari Ini</Text>
        <View style={styles.progressContent}>
          <View style={styles.progressCircle}>
            <Text style={styles.progressText}>
              {Math.round(stats.percentage)}%
            </Text>
          </View>
          <View style={styles.progressInfo}>
            <Text style={styles.progressLabel}>
              {stats.completed} dari {stats.total} aktivitas selesai
            </Text>
            <View style={styles.progressBar}>
              <View
                style={[styles.progressFill, { width: `${stats.percentage}%` }]}
              />
            </View>
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Aksi Cepat</Text>
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push("/add-activity")}>
            <Ionicons name="add-circle" size={24} color="#4c669f" />
            <Text style={styles.actionText}>Tambah Aktivitas</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push("/calendar")}>
            <Ionicons name="calendar" size={24} color="#4c669f" />
            <Text style={styles.actionText}>Lihat Kalender</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Today's Activities */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Aktivitas Hari Ini</Text>
        {todayActivities.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={48} color="#ccc" />
            <Text style={styles.emptyText}>Tidak ada aktivitas hari ini</Text>
          </View>
        ) : (
          todayActivities.map((activity) => (
            <TouchableOpacity
              key={activity.id}
              style={[
                styles.activityCard,
                activity.isCompleted && styles.completedCard,
              ]}
              onPress={() => toggleComplete(activity.id)}>
              <View style={styles.activityContent}>
                <View style={styles.activityHeader}>
                  <View
                    style={[
                      styles.categoryDot,
                      { backgroundColor: getCategoryColor(activity.category) },
                    ]}
                  />
                  <Text
                    style={[
                      styles.activityTitle,
                      activity.isCompleted && styles.completedText,
                    ]}>
                    {activity.title}
                  </Text>
                  <Ionicons
                    name={
                      activity.isCompleted
                        ? "checkmark-circle"
                        : "ellipse-outline"
                    }
                    size={24}
                    color={activity.isCompleted ? "#10B981" : "#ccc"}
                  />
                </View>
                <Text style={styles.activityTime}>{activity.time}</Text>
                {activity.description && (
                  <Text style={styles.activityDescription}>
                    {activity.description}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>

      {/* Upcoming Activities */}
      {upcomingActivities.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Aktivitas Besok</Text>
          {upcomingActivities.slice(0, 3).map((activity) => (
            <View key={activity.id} style={styles.upcomingCard}>
              <View style={styles.activityContent}>
                <View style={styles.activityHeader}>
                  <View
                    style={[
                      styles.categoryDot,
                      { backgroundColor: getCategoryColor(activity.category) },
                    ]}
                  />
                  <Text style={styles.activityTitle}>{activity.title}</Text>
                </View>
                <Text style={styles.activityTime}>{activity.time}</Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  header: {
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  headerContent: {
    alignItems: "center",
  },
  greeting: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 5,
  },
  date: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.8)",
  },
  progressCard: {
    backgroundColor: "#ffffff",
    margin: 20,
    marginTop: -20,
    borderRadius: 15,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#333",
  },
  progressContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  progressCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#4c669f",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  progressText: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: 16,
  },
  progressInfo: {
    flex: 1,
  },
  progressLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 5,
  },
  progressBar: {
    height: 8,
    backgroundColor: "#e5e5e5",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#4c669f",
  },
  quickActions: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#333",
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  actionButton: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    marginHorizontal: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionText: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    textAlign: "center",
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  activityCard: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  completedCard: {
    opacity: 0.7,
    backgroundColor: "#f0f9ff",
  },
  upcomingCard: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: "#4c669f",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  activityContent: {
    flex: 1,
  },
  activityHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  activityTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  completedText: {
    textDecorationLine: "line-through",
    color: "#666",
  },
  activityTime: {
    fontSize: 14,
    color: "#4c669f",
    fontWeight: "500",
    marginLeft: 22,
  },
  activityDescription: {
    fontSize: 14,
    color: "#666",
    marginTop: 5,
    marginLeft: 22,
  },
});
