import React, { useState, useEffect } from "react";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useColorScheme } from "@/hooks/useColorScheme";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const CustomHeader = ({
  title,
  colorScheme,
}: {
  title: string;
  colorScheme: "light" | "dark" | null;
}) => {
  const insets = useSafeAreaInsets();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const formatDay = (date: Date) => {
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  };

  return (
    <LinearGradient
      colors={["#4c669f", "#3b5998", "#192f6a"]}
      style={[styles.headerContainer, { paddingTop: insets.top + 10 }]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}>
      <View style={styles.headerContent}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>{title}</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.timeContainer}>
            <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
            <Text style={styles.dayText}>{formatDay(currentTime)}</Text>
          </View>
          <View style={styles.appIcon}>
            <View style={styles.iconContainer}>
              <View style={styles.noteIconMini}>
                <View style={styles.notePageMini}>
                  <View style={styles.noteLineMini} />
                  <View style={styles.noteLineMini} />
                  <View
                    style={[styles.noteLineMini, styles.noteLineShortMini]}
                  />
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
};

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#4c669f",
        tabBarInactiveTintColor: "#999",
        tabBarStyle: {
          backgroundColor: colorScheme === "dark" ? "#1a1a1a" : "#ffffff",
          borderTopWidth: 0,
          height: 68 + insets.bottom,
          paddingBottom: insets.bottom + 8,
          paddingTop: 10,
          paddingHorizontal: 8,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 10,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "600",
          marginTop: 2,
          marginBottom: 2,
        },
        tabBarIconStyle: {
          marginTop: 2,
          marginBottom: 2,
        },
        header: ({ route }) => {
          const getTitle = () => {
            switch (route.name) {
              case "index":
                return "Beranda";
              case "activities":
                return "Aktivitas";
              case "calendar":
                return "Kalender";
              case "profile":
                return "Profil";
              default:
                return "NoteFlow";
            }
          };
          return <CustomHeader title={getTitle()} colorScheme={colorScheme} />;
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: "Beranda",
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={[
                styles.tabIconContainer,
                focused && styles.tabIconFocused,
              ]}>
              <Ionicons
                name={focused ? "home" : "home-outline"}
                size={20}
                color={color}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="activities"
        options={{
          title: "Aktivitas",
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={[
                styles.tabIconContainer,
                focused && styles.tabIconFocused,
              ]}>
              <Ionicons
                name={focused ? "list" : "list-outline"}
                size={20}
                color={color}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          title: "Kalender",
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={[
                styles.tabIconContainer,
                focused && styles.tabIconFocused,
              ]}>
              <Ionicons
                name={focused ? "calendar" : "calendar-outline"}
                size={20}
                color={color}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profil",
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={[
                styles.tabIconContainer,
                focused && styles.tabIconFocused,
              ]}>
              <Ionicons
                name={focused ? "person" : "person-outline"}
                size={20}
                color={color}
              />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#ffffff",
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  timeContainer: {
    alignItems: "flex-end",
  },
  timeText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#ffffff",
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  dayText: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.8)",
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  appIcon: {
    marginLeft: 5,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  noteIconMini: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  notePageMini: {
    width: 18,
    height: 22,
    backgroundColor: "#ffffff",
    borderRadius: 2,
    paddingVertical: 4,
    paddingHorizontal: 3,
  },
  noteLineMini: {
    height: 1,
    backgroundColor: "#4c669f",
    marginVertical: 1,
    borderRadius: 0.5,
  },
  noteLineShortMini: {
    width: "70%",
  },
  tabIconContainer: {
    paddingVertical: 1,
    paddingHorizontal: 6,
    borderRadius: 6,
    minHeight: 26,
    minWidth: 26,
    justifyContent: "center",
    alignItems: "center",
  },
  tabIconFocused: {
    backgroundColor: "rgba(76, 102, 159, 0.25)",
    transform: [{ scale: 1.05 }],
  },
});
