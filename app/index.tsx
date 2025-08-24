import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { NotificationService } from '../services/NotificationService';
import { AudioService } from '../services/AudioService';

const AnimatedIcon = () => {
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Rotation animation
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 8000,
        useNativeDriver: true,
      })
    ).start();

    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Glow animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: false,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, [rotateAnim, pulseAnim, glowAnim]);

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  });

  return (
    <View style={styles.iconContainer}>
      {/* Glow Effect */}
      <Animated.View
        style={[
          styles.glowCircle,
          {
            opacity: glowOpacity,
          },
        ]}
      />
      
      {/* Main Icon Container */}
      <Animated.View
        style={[
          styles.logoCircle,
          {
            transform: [
              { scale: pulseAnim },
              { rotate: rotation },
            ],
          },
        ]}
      >
        {/* Note Icon */}
        <View style={styles.noteIcon}>
          <View style={styles.notePage}>
            <View style={styles.noteLine} />
            <View style={styles.noteLine} />
            <View style={styles.noteLine} />
            <View style={[styles.noteLine, styles.noteLineShort]} />
          </View>
          {/* Pencil Icon */}
          <View style={styles.pencilIcon}>
            <View style={styles.pencilBody} />
            <View style={styles.pencilTip} />
          </View>
        </View>
      </Animated.View>
    </View>
  );
};

const LoadingWave = () => {
  const wave1 = useRef(new Animated.Value(0)).current;
  const wave2 = useRef(new Animated.Value(0)).current;
  const wave3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const createWaveAnimation = () => {
      const animations = [
        Animated.timing(wave1, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(wave2, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(wave3, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ];

      const resetAnimations = [
        Animated.timing(wave1, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
        Animated.timing(wave2, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
        Animated.timing(wave3, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ];

      Animated.sequence([
        Animated.stagger(150, animations),
        Animated.delay(500),
        Animated.parallel(resetAnimations),
      ]).start(() => createWaveAnimation());
    };

    createWaveAnimation();
  }, [wave1, wave2, wave3]);

  return (
    <View style={styles.loadingWave}>
      <Animated.View
        style={[
          styles.waveBar,
          {
            transform: [{
              scaleY: wave1.interpolate({
                inputRange: [0, 1],
                outputRange: [0.3, 1],
              }),
            }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.waveBar,
          {
            transform: [{
              scaleY: wave2.interpolate({
                inputRange: [0, 1],
                outputRange: [0.3, 1],
              }),
            }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.waveBar,
          {
            transform: [{
              scaleY: wave3.interpolate({
                inputRange: [0, 1],
                outputRange: [0.3, 1],
              }),
            }],
          },
        ]}
      />
    </View>
  );
};

export default function SplashScreen() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const textAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animationSequence = Animated.sequence([
      // Icon appears first
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ]),
      // Text slides up
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(textAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    ]);

    animationSequence.start(() => {
      // Haptic feedback when animation completes
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    });

    // Initialize notifications
    NotificationService.registerForPushNotificationsAsync().catch(error => {
      console.warn('Failed to register for notifications:', error);
    });

    // Setup notification listeners
    const listeners = NotificationService.setupNotificationListeners();

    // Initialize audio service
    AudioService.initialize().catch(error => {
      console.warn('Failed to initialize audio service:', error);
    });

    const timer = setTimeout(() => {
      router.replace('/(tabs)');
    }, 3500);

    return () => {
      clearTimeout(timer);
      // Cleanup listeners when component unmounts
      NotificationService.removeNotificationListeners(listeners);
    };
  }, [fadeAnim, scaleAnim, slideAnim, textAnim]);

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <LinearGradient
        colors={['#4c669f', '#3b5998', '#192f6a']}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.content}>
          {/* Animated Icon */}
          <Animated.View
            style={[
              styles.logoContainer,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <AnimatedIcon />
          </Animated.View>

          {/* App Name and Tagline */}
          <Animated.View
            style={[
              styles.textContainer,
              {
                opacity: textAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <Text style={styles.appName}>📋 NoteFlow</Text>
            <Text style={styles.tagline}>Organisir Aktivitas Harian Anda</Text>
            <Text style={styles.subtitle}>Modern • Interaktif • Efisien</Text>
          </Animated.View>

          {/* Loading Animation */}
          <Animated.View
            style={[
              styles.loadingContainer,
              {
                opacity: textAnim,
              },
            ]}
          >
            <LoadingWave />
            <Text style={styles.loadingText}>Mempersiapkan aplikasi...</Text>
          </Animated.View>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  logoContainer: {
    marginBottom: 60,
  },
  iconContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowCircle: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    shadowColor: '#ffffff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 20,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
  },
  noteIcon: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notePage: {
    width: 50,
    height: 60,
    backgroundColor: '#ffffff',
    borderRadius: 4,
    paddingVertical: 12,
    paddingHorizontal: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  noteLine: {
    height: 2,
    backgroundColor: '#4c669f',
    marginVertical: 2,
    borderRadius: 1,
  },
  noteLineShort: {
    width: '70%',
  },
  pencilIcon: {
    position: 'absolute',
    bottom: -5,
    right: -10,
    transform: [{ rotate: '45deg' }],
  },
  pencilBody: {
    width: 16,
    height: 3,
    backgroundColor: '#ffd700',
    borderRadius: 1.5,
  },
  pencilTip: {
    width: 0,
    height: 0,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderBottomWidth: 4,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#333',
    alignSelf: 'center',
    marginTop: -1,
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 80,
  },
  appName: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 12,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  tagline: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    fontWeight: '500',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    fontStyle: 'italic',
    letterSpacing: 1,
  },
  loadingContainer: {
    position: 'absolute',
    bottom: 100,
    alignItems: 'center',
  },
  loadingWave: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  waveBar: {
    width: 4,
    height: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    marginHorizontal: 2,
    borderRadius: 2,
  },
  loadingText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
    letterSpacing: 0.5,
  },
});
