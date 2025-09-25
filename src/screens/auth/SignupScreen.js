import React, { useState, useRef, useEffect, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  FlatList
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import PhoneInput from 'react-native-phone-number-input';
import { AuthContext } from '../../context/AuthContext';

const { width, height } = Dimensions.get('window');
const COLORS = {
  primary: '#0A2E36',
  secondary: '#25CED1',
  accent: '#FF6B6B',
  white: '#FFFFFF',
  foam: '#F4FAFF',
  darkTeal: '#0F4C5C',
  background: 'rgba(15, 76, 92, 0.9)',
  success: '#4CAF50',
};

export default function SignupScreen({ navigation }) {
  const { login } = useContext(AuthContext);
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState(['', '', '', '']);
  const [error, setError] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [canResend, setCanResend] = useState(true);
  const [resendTimer, setResendTimer] = useState(30);

  const phoneInput = useRef(null);
  const inputRefs = useRef([]);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const stepWidth = width - 50;

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.toLowerCase());
  const validatePhone = (phone) => phone.replace(/\D/g,'').length >= 10;

  const handleSignup = () => {
    setError('');
    let isValid = true;

    if(step === 1) {
      if(!fullName.trim()) {
        isValid = false;
        setError('Please enter full name');
      }
      else if(!validateEmail(email)) {
        isValid = false;
        setError('Please enter valid email');
      }
      else if(!validatePhone(phoneNumber)) {
        isValid = false;
        setError('Please enter valid phone number');
      }
      
      if(isValid) {
        setOtpSent(true);
        setOtp(['', '', '', '']);
        Animated.timing(slideAnim, {
          toValue: -stepWidth,
          duration: 300,
          useNativeDriver: true,
        }).start(() => setStep(2));
      }
    }
    else {
      if(otp.join('').length !== 4) {
        isValid = false;
        setError('Please enter complete OTP');
      }
      else if(password !== confirmPassword) {
        isValid = false;
        setError('Passwords do not match');
      }
      else if(password.length < 6) {
        isValid = false;
        setError('Password must be at least 6 characters');
      }

      if(isValid) {
        login({
          name: fullName,
          email: email,
          phone: phoneNumber,
          memberSince: new Date().getFullYear().toString(),
          washesCompleted: 0
        });

        navigation.reset({
          index: 0,
          routes: [{ name: 'Main' }],
        });
      }
    }
  };

  const handleOtpChange = (index, value) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    value && index < 3 && inputRefs.current[index + 1]?.focus();
  };

  const handleResendOTP = () => {
    setResendTimer(30);
    setCanResend(false);
  };

  useEffect(() => {
    if (!canResend && resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(prev => prev - 1), 1000);
      return () => clearTimeout(timer);
    } else if (resendTimer === 0) {
      setCanResend(true);
    }
  }, [canResend, resendTimer]);

  const renderContent = () => (
    <>
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="arrow-back" size={24} color={COLORS.white} />
      </TouchableOpacity>

      <MaterialCommunityIcons 
        name={step === 1 ? "account-plus" : "shield-key"} 
        size={60} 
        color={COLORS.secondary} 
        style={styles.icon}
      />

      <Animated.View 
        style={[styles.slider, { 
          transform: [{ translateX: slideAnim }],
          width: stepWidth * 2
        }]}
      >
        {/* Step 1: Signup Form */}
        <View style={[styles.step, { width: stepWidth }]}>
          <Text style={styles.title}>Create Account</Text>
          
          <View style={styles.inputContainer}>
            <Ionicons name="person-outline" size={24} color={COLORS.white} />
            <TextInput
              style={styles.input}
              placeholder="Full Name"
              placeholderTextColor={COLORS.foam}
              value={fullName}
              onChangeText={setFullName}
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={24} color={COLORS.white} />
            <TextInput
              style={styles.input}
              placeholder="Email Address"
              placeholderTextColor={COLORS.foam}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.phoneContainer}>
            <PhoneInput
              ref={phoneInput}
              defaultValue={phoneNumber}
              defaultCode="IN"
              layout="first"
              onChangeFormattedText={setPhoneNumber}
              containerStyle={styles.phoneInputContainer}
              textContainerStyle={styles.phoneTextContainer}
              flagButtonStyle={styles.flagButton}
              textInputStyle={styles.phoneInput}
              codeTextStyle={styles.codeText}
            />
          </View>
        </View>

        {/* Step 2: OTP Verification */}
        <View style={[styles.step, { width: stepWidth }]}>
          <View style={styles.successContainer}>
            <Ionicons name="checkmark-circle" size={32} color={COLORS.success} />
            <Text style={styles.successText}>
              OTP sent to {phoneNumber}
            </Text>
          </View>
          
          <Text style={styles.title}>Verify OTP</Text>
          
          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                style={styles.otpInput}
                keyboardType="number-pad"
                maxLength={1}
                value={digit}
                onChangeText={(value) => handleOtpChange(index, value)}
                ref={(ref) => (inputRefs.current[index] = ref)}
              />
            ))}
          </View>

          <TouchableOpacity 
            style={styles.resendButton}
            onPress={handleResendOTP}
            disabled={!canResend}
          >
            <Text style={[styles.resendText, !canResend && styles.disabledResend]}>
              {canResend ? 'Resend OTP' : `Resend in ${resendTimer}s`}
            </Text>
          </TouchableOpacity>

          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={24} color={COLORS.white} />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor={COLORS.foam}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={24} color={COLORS.white} />
            <TextInput
              style={styles.input}
              placeholder="Confirm Password"
              placeholderTextColor={COLORS.foam}
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
          </View>
        </View>
      </Animated.View>

      {error && <Text style={styles.errorText}>{error}</Text>}

      <TouchableOpacity 
        style={styles.button}
        onPress={handleSignup}
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={[COLORS.secondary, COLORS.darkTeal]}
          style={styles.buttonGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Text style={styles.buttonText}>
            {step === 1 ? 'Send OTP' : 'Create Account'}
          </Text>
          <MaterialCommunityIcons 
            name={step === 2 ? "check-circle" : "arrow-right"} 
            size={24} 
            color="white" 
          />
        </LinearGradient>
      </TouchableOpacity>
    </>
  );

  return (
    <ImageBackground 
      source={require('../../assets/wash14.png')} 
      style={styles.container}
      blurRadius={10}
    >
      <LinearGradient
        colors={[COLORS.background, COLORS.darkTeal]}
        style={styles.gradient}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardContainer}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
      >
        <FlatList
          data={[1]}
          renderItem={renderContent}
          keyExtractor={() => 'signup-key'}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={false}
        />
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingBottom: 40,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.95,
  },
  backButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 30,
    left: 25,
    zIndex: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 10,
    padding: 8,
  },
  icon: {
    alignSelf: 'center',
    marginBottom: 30,
    marginTop: 60,
  },
  slider: {
    flexDirection: 'row',
  },
  step: {
    paddingHorizontal: 15,
    paddingBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: 25,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 15,
  },
  input: {
    flex: 1,
    color: COLORS.white,
    fontSize: 16,
    marginLeft: 15,
    paddingVertical: 4,
  },
  phoneContainer: {
    marginBottom: 15,
  },
  phoneInputContainer: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    width: '100%',
    borderRadius: 12,
    height: 56,
  },
  phoneTextContainer: {
    backgroundColor: 'transparent',
    paddingVertical: 0,
    borderRadius: 12,
    height: 56,
  },
  phoneInput: {
    color: COLORS.white,
    height: 56,
    includeFontPadding: false,
  },
  codeText: {
    color: COLORS.white,
  },
  flagButton: {
    borderRightWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 30,
    marginTop: 15,
  },
  otpInput: {
    width: 50,
    height: 60,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 10,
    textAlign: 'center',
    fontSize: 24,
    color: COLORS.white,
    fontWeight: '500',
    marginHorizontal: 5,
  },
  resendButton: {
    alignSelf: 'center',
    marginTop: 20,
    padding: 10,
  },
  resendText: {
    color: COLORS.secondary,
    fontWeight: '500',
    fontSize: 15,
  },
  disabledResend: {
    color: COLORS.foam,
    opacity: 0.6,
  },
  button: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 25,
    marginBottom: 20,
  },
  buttonGradient: {
    paddingVertical: 18,
    paddingHorizontal: 30,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '600',
    marginRight: 12,
  },
  errorText: {
    color: COLORS.accent,
    textAlign: 'center',
    marginTop: 15,
    fontSize: 14,
    fontWeight: '500',
  },
  successContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(76,175,80,0.15)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 25,
  },
  successText: {
    color: COLORS.success,
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
  },
});