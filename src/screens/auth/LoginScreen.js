import React, { useState, useRef, useEffect, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  Easing,
  ImageBackground,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { AuthContext } from '../../context/AuthContext';

const { width, height } = Dimensions.get('window');

const COLORS = {
  primary: '#0A2E36',
  secondary: '#25CED1',
  accent: '#FF6B6B',
  white: '#FFFFFF',
  foam: '#F4FAFF',
  waterBlue: '#2D93AD',
};

const DIMENSIONS = {
  inputPadding: 15,
  borderRadius: 15,
  buttonHeight: 55,
};

const ANIMATION_CONFIGS = {
  bubble: {
    duration: { min: 3000, max: 5000 },
    scale: { min: 0.5, max: 1.5 },
  },
  waterWave: { duration: 15000 },
  logoScale: { duration: 1000 },
};

export default function LoginScreen({ navigation }) {
  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState({ email: false, password: false });
  const [showEmailError, setShowEmailError] = useState(false);
  const [showPasswordError, setShowPasswordError] = useState(false);

  // Animation Refs (keep all existing animation code)
  const waterWaveAnim = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(1)).current;
  const bubbles = useRef(
    Array(8).fill().map(() => ({
      x: new Animated.Value(Math.random() * width),
      y: new Animated.Value(height + 100),
      scale: new Animated.Value(0.5 + Math.random()),
      opacity: new Animated.Value(0.6),
    }))
  ).current;

  // Animation Handlers (keep all existing animation code)
  useEffect(() => {
    startAnimations();
    return () => stopAnimations();
  }, []);

  const startAnimations = () => {
    startBubbleAnimations();
    startWaterWaveAnimation();
    startLogoAnimation();
  };

  const stopAnimations = () => {
    waterWaveAnim.stopAnimation();
    logoScale.stopAnimation();
    bubbles.forEach(bubble => {
      bubble.x.stopAnimation();
      bubble.y.stopAnimation();
      bubble.scale.stopAnimation();
      bubble.opacity.stopAnimation();
    });
  };

  const startBubbleAnimations = () => {
    bubbles.forEach(bubble => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(bubble.y, {
            toValue: -100,
            duration: ANIMATION_CONFIGS.bubble.duration.min + 
              Math.random() * (ANIMATION_CONFIGS.bubble.duration.max - ANIMATION_CONFIGS.bubble.duration.min),
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.timing(bubble.y, {
            toValue: height + 100,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.spring(bubble.scale, {
            toValue: ANIMATION_CONFIGS.bubble.scale.max,
            useNativeDriver: true,
          }),
          Animated.spring(bubble.scale, {
            toValue: ANIMATION_CONFIGS.bubble.scale.min,
            useNativeDriver: true,
          }),
        ])
      ).start();
    });
  };

  const startWaterWaveAnimation = () => {
    Animated.loop(
      Animated.timing(waterWaveAnim, {
        toValue: 1,
        duration: ANIMATION_CONFIGS.waterWave.duration,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  };

  const startLogoAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(logoScale, {
          toValue: 1.05,
          duration: ANIMATION_CONFIGS.logoScale.duration,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
        Animated.timing(logoScale, {
          toValue: 1,
          duration: ANIMATION_CONFIGS.logoScale.duration,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const handleLogin = () => {
    const emailError = !email.trim();
    const passwordError = !password.trim();

    setShowEmailError(emailError);
    setShowPasswordError(passwordError);

    if (!emailError && !passwordError) {
      // Call login function from AuthContext
      login({
        name: 'John Doe',
        email: email,
        phone: '+1 234 567 890',
        memberSince: new Date().getFullYear().toString(),
        washesCompleted: 0
      });

      navigation.reset({
        index: 0,
        routes: [{ name: 'Main' }],
      });
    }
  };

  const handleSkip = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Main' }],
    });
  };

  const renderInputField = (icon, placeholder, value, onChange, error, isPassword = false) => (
    <>
      <View style={[
        styles.inputContainer,
        isFocused[placeholder.toLowerCase()] && styles.inputFocused,
        error && styles.inputError
      ]}>
        <Ionicons name={icon} size={24} color={COLORS.white} />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={COLORS.foam}
          value={value}
          onChangeText={onChange}
          secureTextEntry={isPassword && !showPassword}
          onFocus={() => setIsFocused({ ...isFocused, [placeholder.toLowerCase()]: true })}
          onBlur={() => setIsFocused({ ...isFocused, [placeholder.toLowerCase()]: false })}
          autoCapitalize="none"
        />
        {isPassword && (
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeIcon}
          >
            <Ionicons
              name={showPassword ? 'eye-off' : 'eye'}
              size={24}
              color={COLORS.white}
            />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={styles.errorText}>Please enter your {placeholder.toLowerCase()}</Text>}
    </>
  );

  return (
    <ImageBackground
      source={require('../../assets/wash14.png')}
      style={styles.container}
      blurRadius={10}
    >
      <LinearGradient
        colors={['rgba(10, 46, 54, 0.9)', 'rgba(37, 206, 209, 0.4)']}
        style={styles.overlay}
      />

      <TouchableOpacity 
        style={styles.skipButton}
        onPress={handleSkip}
      >
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      {bubbles.map((bubble, index) => (
        <Animated.View
          key={index}
          style={[
            styles.bubble,
            {
              opacity: bubble.opacity,
              transform: [
                { translateX: bubble.x },
                { translateY: bubble.y },
                { scale: bubble.scale },
              ],
            },
          ]}
        />
      ))}

      <Animated.View
        style={[
          styles.waterWave,
          {
            transform: [
              {
                translateX: waterWaveAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-width, 0],
                }),
              },
            ],
          },
        ]}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <Animated.View style={[styles.logoContainer, { transform: [{ scale: logoScale }] }]}>
          <MaterialCommunityIcons name="car-wash" size={60} color={COLORS.white} />
        </Animated.View>

        <View style={styles.formContainer}>
          {renderInputField(
            'person-outline',
            'Email / Phone',
            email,
            (text) => {
              setEmail(text);
              setShowEmailError(false);
            },
            showEmailError
          )}

          {renderInputField(
            'lock-closed-outline',
            'Password',
            password,
            (text) => {
              setPassword(text);
              setShowPasswordError(false);
            },
            showPasswordError,
            true
          )}

          <TouchableOpacity 
            onPress={() => navigation.navigate('ForgotPassword')}
            style={styles.forgotPasswordContainer}
          >
            <Text style={styles.footerText}>Forgot Password?</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
            <LinearGradient
              colors={[COLORS.secondary, COLORS.waterBlue]}
              style={styles.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.buttonText}>Login</Text>
              <MaterialCommunityIcons name="car-wash" size={24} color="white" />
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>New User? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
              <Text style={[styles.footerText, styles.accentText]}>Create Account</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.socialLoginContainer}>
            <Text style={styles.socialText}>Or continue with</Text>
            <View style={styles.socialIcons}>
              {['logo-google', 'logo-apple', 'logo-facebook'].map((icon) => (
                <TouchableOpacity key={icon} style={styles.socialButton}>
                  <Ionicons name={icon} size={28} color={COLORS.white} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  keyboardView: {
    flex: 1,
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  formContainer: {
    marginHorizontal: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 25,
    padding: 25,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: DIMENSIONS.borderRadius,
    paddingHorizontal: 20,
    paddingVertical: DIMENSIONS.inputPadding,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  inputFocused: {
    borderColor: COLORS.secondary,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  inputError: {
    borderColor: COLORS.accent,
  },
  input: {
    flex: 1,
    color: COLORS.white,
    fontSize: 16,
    marginLeft: 15,
  },
  eyeIcon: {
    marginLeft: 10,
    padding: 5,
  },
  loginButton: {
    borderRadius: DIMENSIONS.borderRadius,
    overflow: 'hidden',
    marginTop: 20,
  },
  buttonGradient: {
    paddingVertical: 18,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '600',
    marginRight: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 25,
  },
  footerText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '500',
  },
  accentText: {
    color: COLORS.secondary,
  },
  socialLoginContainer: {
    marginTop: 30,
    alignItems: 'center',
  },
  socialText: {
    color: COLORS.foam,
    marginBottom: 15,
  },
  socialIcons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 25,
  },
  socialButton: {
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 50,
  },
  bubble: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  waterWave: {
    position: 'absolute',
    height: 150,
    width: width * 2,
    backgroundColor: 'rgba(37, 206, 209, 0.1)',
    top: height - 200,
    transform: [{ rotate: '-15deg' }],
  },
  errorText: {
    color: COLORS.accent,
    fontSize: 12,
    marginTop: -10,
    marginBottom: 10,
    marginLeft: 10,
  },
  skipButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 1,
    padding: 10,
  },
  skipText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '500',
  },
  forgotPasswordContainer: {
    alignSelf: 'flex-end',
    marginBottom: 15,
  },
});