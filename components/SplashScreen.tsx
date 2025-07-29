import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';

interface SplashScreenProps {
  onFinish: () => void;
}

export default function SplashScreen({ onFinish }: SplashScreenProps) {
  const logoScale = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const sparkleRotation = useRef(new Animated.Value(0)).current;
  console.log("Renderizando splash");

  useEffect(() => {
    // Logo animation sequence
    Animated.sequence([
      // Logo appears with scale and fade
      Animated.parallel([
        Animated.timing(logoScale, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
      // Text appears
      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      // Hold for a moment
      Animated.delay(800),
    ]).start(() => {
      onFinish();
    });

    // Continuous sparkle rotation
    Animated.loop(
      Animated.timing(sparkleRotation, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const sparkleRotate = sparkleRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <LinearGradient
      colors={['#667eea', '#764ba2', '#8b5cf6']}
      style={styles.container}
    >
      <View style={styles.content}>
        {/* Animated Logo */}
        <Animated.View
          style={[
            styles.logoContainer,
            {
              transform: [{ scale: logoScale }],
              opacity: logoOpacity,
            },
          ]}
        >
          {/* Main Logo Circle */}
          <View style={styles.logoCircle}>
            <LinearGradient
              colors={['#fbbf24', '#f59e0b']}
              style={styles.logoGradient}
            >
              <Text style={styles.logoText}>M</Text>
            </LinearGradient>
          </View>

          {/* Sparkle Effect */}
          <Animated.View
            style={[ 
              styles.sparkleContainer,
              {
                transform: [{ rotate: sparkleRotate }],
              },
            ]}
          >
            <View style={styles.sparkle}>
              <Feather name="zap" size={16} color="#fbbf24" />
            </View>
            <View style={[styles.sparkle, styles.sparkle2]}>
              <Feather name="zap" size={12} color="#f59e0b" />
            </View>
            <View style={[styles.sparkle, styles.sparkle3]}>
              <Feather name="zap" size={14} color="#fbbf24" />
            </View>
          </Animated.View>

          {/* Gaming Icon */}
          <View style={styles.gamepadIcon}>
            <MaterialCommunityIcons name="gamepad-variant" size={24} color="rgba(255, 255, 255, 0.8)" />
          </View>
        </Animated.View>

        {/* Animated Text */}
        <Animated.View
          style={[
            styles.textContainer,
            {
              opacity: textOpacity,
            },
          ]}
        >
          <Text style={styles.appName}>MMOTrack</Text>
          <Text style={styles.tagline}>Your MMO Progress Diary</Text>
          <View style={styles.loadingDots}>
            <View style={styles.dot} />
            <View style={[styles.dot, styles.dot2]} />
            <View style={[styles.dot, styles.dot3]} />
          </View>
        </Animated.View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  logoContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  logoGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  logoText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: 'white',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  sparkleContainer: {
    position: 'absolute',
    width: 160,
    height: 160,
  },
  sparkle: {
    position: 'absolute',
    top: 10,
    left: '50%',
    marginLeft: -8,
  },
  sparkle2: {
    top: '50%',
    left: 10,
    marginTop: -6,
    marginLeft: 0,
  },
  sparkle3: {
    bottom: 10,
    right: 10,
    top: 'auto',
    left: 'auto',
    marginLeft: 0,
  },
  gamepadIcon: {
    position: 'absolute',
    bottom: -10,
    right: -10,
    backgroundColor: 'rgba(139, 92, 246, 0.9)',
    borderRadius: 20,
    padding: 8,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  textContainer: {
    alignItems: 'center',
  },
  appName: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  tagline: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 32,
    textAlign: 'center',
  },
  loadingDots: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
  },
  dot2: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  dot3: {
    backgroundColor: 'rgba(255, 255, 255, 1)',
  },
});