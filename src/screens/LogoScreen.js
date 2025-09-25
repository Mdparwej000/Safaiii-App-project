import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions, Text, Easing } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const { width, height } = Dimensions.get('window');
const LOGO_SIZE = 120;
const DURATION = 4000;

const CarIcon = ({ color = '#fff' }) => (
  <Svg width={LOGO_SIZE} height={LOGO_SIZE} viewBox="0 0 24 24">
    <Path fill={color} d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.85 7h10.29l1.04 3H5.81l1.04-3zM19 17H5v-5h14v5z"/>
    <Path fill={color} d="M7.5 16c.83 0 1.5-.67 1.5-1.5S8.33 13 7.5 13 6 13.67 6 14.5 6.67 16 7.5 16zm9 0c.83 0 1.5-.67 1.5-1.5s-.67-1.5-1.5-1.5-1.5.67-1.5 1.5.67 1.5 1.5 1.5zM5 11h14v2H5z"/>
  </Svg>
);

export default function LogoScreen({ navigation }) {
  const carPosition = useRef(new Animated.Value(-LOGO_SIZE)).current;
  const carScale = useRef(new Animated.Value(0.8)).current;
  const carRotate = useRef(new Animated.Value(0)).current;
  const washOpacity = useRef(new Animated.Value(0)).current;
  const gradientProgress = useRef(new Animated.Value(0)).current;
  const textScale = useRef(new Animated.Value(0)).current;
  const waveAnim = useRef(new Animated.Value(0)).current;
  const textWaveAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Particle wave animation
    Animated.loop(
      Animated.timing(waveAnim, {
        toValue: 1,
        duration: 2000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Text wave animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(textWaveAnim, {
          toValue: 1,
          duration: 2000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(textWaveAnim, {
          toValue: 0,
          duration: 2000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Main animation sequence
    Animated.parallel([
      Animated.sequence([
        Animated.timing(carPosition, {
          toValue: (width - LOGO_SIZE) / 2,
          duration: 1000,
          easing: Easing.bezier(0.4, 0, 0.2, 1),
          useNativeDriver: true,
        }),
        Animated.parallel([
          Animated.spring(carScale, {
            toValue: 1.2,
            friction: 3,
            useNativeDriver: true,
          }),
          Animated.spring(carRotate, {
            toValue: 1,
            friction: 3,
            useNativeDriver: true,
          }),
        ]),
      ]),
      Animated.sequence([
        Animated.delay(800),
        Animated.timing(washOpacity, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(gradientProgress, {
        toValue: 1,
        duration: DURATION,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(2500),
        Animated.spring(textScale, {
          toValue: 1,
          friction: 4,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    const timer = setTimeout(() => {
      navigation.replace('Login');
    }, DURATION);

    return () => clearTimeout(timer);
  }, []);

  const interpolatedGradient = gradientProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['#0A2E36', '#25CED1'],
  });

  const particleTranslate = (i) => waveAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, Math.sin((i * Math.PI)/15) * 40]
  });

  const textTranslateY = textWaveAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -4]
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.gradient, { backgroundColor: interpolatedGradient }]}>
        {/* Animated Car */}
        <Animated.View style={[
          styles.carContainer,
          {
            transform: [
              { translateX: carPosition },
              { scale: carScale },
              { 
                rotate: carRotate.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['-30deg', '0deg']
                })
              }
            ]
          }
        ]}>
          <CarIcon />
        </Animated.View>

        {/* Wash Particles */}
        <Animated.View style={[styles.washEffect, { opacity: washOpacity }]}>
          {[...Array(30)].map((_, i) => (
            <Animated.View
              key={i}
              style={[
                styles.particle,
                {
                  backgroundColor: i % 2 ? '#7FE7F4' : '#25CED1',
                  transform: [
                    { translateY: particleTranslate(i) },
                    { rotate: `${i * 12}deg` }
                  ]
                }
              ]}
            />
          ))}
        </Animated.View>

        {/* Animated Text */}
        <Animated.View style={[
          styles.textContainer,
          { 
            transform: [
              { translateY: textTranslateY },
              { scale: textScale }
            ]
          }
        ]}>
          <Text style={styles.appName}>SAFAiii</Text>
          <Animated.View style={{ 
            transform: [{
              translateY: textTranslateY.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -2]
              })
            }]
          }}>
            <Text style={styles.tagline}>Care Your Car</Text>
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  carContainer: {
    position: 'absolute',
    zIndex: 3,
    marginBottom: 100,
  },
  washEffect: {
    position: 'absolute',
    width: LOGO_SIZE + 100,
    height: LOGO_SIZE + 100,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  particle: {
    width: 8,
    height: 8,
    borderRadius: 4,
    margin: 2,
    opacity: 0.7,
  },
  textContainer: {
    position: 'absolute',
    bottom: height * 0.2,
    zIndex: 1,
    alignItems: 'center',
  },
  appName: {
    fontSize: 42,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 2,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 10,
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    letterSpacing: 1.5,
    fontStyle: 'italic',
    textShadowColor: 'rgba(0,0,0,0.1)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});