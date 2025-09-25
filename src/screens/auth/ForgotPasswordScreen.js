import React, { useState, useRef, useEffect } from 'react';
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

export default function ForgotPasswordScreen({ navigation }) {
  const [step, setStep] = useState(1);
  const [contactMethod, setContactMethod] = useState('email');
  const [contactInfo, setContactInfo] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState(['', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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

  const handleBack = () => {
    if (step === 1) {
      navigation.goBack();
    } else {
      Animated.timing(slideAnim, {
        toValue: -stepWidth * (step - 2),
        duration: 300,
        useNativeDriver: true,
      }).start(() => setStep(prev => prev - 1));
    }
  };

  const handleNextStep = () => {
    setError('');
    let isValid = true;

    switch(step) {
      case 1:
        if (contactMethod === 'email') {
          isValid = contactInfo && validateEmail(contactInfo);
          !isValid && setError('Please enter a valid email address');
        } else {
          isValid = phoneNumber && validatePhone(phoneNumber);
          !isValid && setError('Please enter a valid phone number');
        }
        if (isValid) {
          setOtpSent(true);
          setOtp(['', '', '', '']);
        }
        break;

      case 2:
        isValid = otp.join('').length === 4;
        !isValid && setError('Please enter the complete 4-digit OTP');
        break;

      case 3:
        if (!newPassword || !confirmPassword) {
          isValid = false;
          setError('Please fill in both password fields');
        } else if (newPassword !== confirmPassword) {
          isValid = false;
          setError('Passwords do not match');
        } else if (newPassword.length < 6) {
          isValid = false;
          setError('Password must be at least 6 characters');
        }
        if (isValid) navigation.navigate('Login');
        break;
    }

    if (isValid && step < 3) {
      Animated.timing(slideAnim, {
        toValue: -stepWidth * step,
        duration: 300,
        useNativeDriver: true,
      }).start(() => setStep(prev => prev + 1));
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

  const renderProgress = () => (
    <View style={styles.progressContainer}>
      <View style={styles.progressTrack} />
      <View style={[styles.progressFill, { 
        width: `${(step-1) * 50}%`,
        backgroundColor: COLORS.secondary 
      }]} />
      {[1, 2, 3].map((num) => (
        <View 
          key={num} 
          style={[
            styles.progressDot,
            num <= step && styles.activeDot,
            num === step && styles.currentDot
          ]}
        >
          {num < step ? (
            <Ionicons 
              name="checkmark" 
              size={16} 
              color={COLORS.white} 
              style={styles.checkIcon}
            />
          ) : (
            <Text style={styles.progressNumber}>{num}</Text>
          )}
        </View>
      ))}
    </View>
  );

  const renderContactToggle = () => (
    <View style={styles.toggleContainer}>
      <TouchableOpacity
        style={[
          styles.toggleButton,
          contactMethod === 'email' && styles.activeToggle,
          otpSent && styles.disabledToggle
        ]}
        onPress={() => !otpSent && setContactMethod('email')}
        disabled={otpSent}
      >
        <Text style={styles.toggleText}>Email</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.toggleButton,
          contactMethod === 'phone' && styles.activeToggle,
          otpSent && styles.disabledToggle
        ]}
        onPress={() => !otpSent && setContactMethod('phone')}
        disabled={otpSent}
      >
        <Text style={styles.toggleText}>SMS</Text>
      </TouchableOpacity>
    </View>
  );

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
        onPress={handleBack}
      >
        <Ionicons name="arrow-back" size={24} color={COLORS.white} />
      </TouchableOpacity>

      <MaterialCommunityIcons 
        name={step === 1 ? "email-edit" : step === 2 ? "shield-key" : "lock-reset"} 
        size={60} 
        color={COLORS.secondary} 
        style={styles.icon}
      />

      {renderProgress()}

      <Animated.View 
        style={[styles.slider, { 
          transform: [{ translateX: slideAnim }],
          width: stepWidth * 3
        }]}
      >
        {/* Step 1 */}
        <View style={[styles.step, { width: stepWidth }]}>
          <Text style={styles.title}>Password Recovery</Text>
          {renderContactToggle()}
          {contactMethod === 'email' ? (
            <View style={[styles.inputContainer, otpSent && styles.disabledInput]}>
              <Ionicons name="mail-outline" size={24} color={COLORS.white} />
              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor={COLORS.foam}
                value={contactInfo}
                onChangeText={setContactInfo}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!otpSent}
              />
            </View>
          ) : (
            <View style={[styles.phoneContainer, otpSent && styles.disabledInput]}>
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
                disabled={otpSent}
              />
            </View>
          )}
        </View>

        {/* Step 2 */}
        <View style={[styles.step, { width: stepWidth }]}>
          <View style={styles.successContainer}>
            <Ionicons name="checkmark-circle" size={32} color={COLORS.success} />
            <Text style={styles.successText}>
              OTP sent to {contactMethod === 'email' ? contactInfo : phoneNumber}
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
        </View>

        {/* Step 3 */}
        <View style={[styles.step, { width: stepWidth }]}>
          <Text style={styles.title}>Create New Password</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={24} color={COLORS.white} />
            <TextInput
              style={styles.input}
              placeholder="New Password"
              placeholderTextColor={COLORS.foam}
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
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
        onPress={handleNextStep}
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={[COLORS.secondary, COLORS.darkTeal]}
          style={styles.buttonGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Text style={styles.buttonText}>
            {step === 1 ? 'Send OTP' : step === 2 ? 'Verify OTP' : 'Reset Password'}
          </Text>
          <MaterialCommunityIcons 
            name={step === 3 ? "check-circle" : "arrow-right"} 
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
          keyExtractor={() => 'forgot-password'}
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
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  progressTrack: {
    position: 'absolute',
    width: '100%',
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  progressFill: {
    height: '100%',
  },
  progressDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  activeDot: {
    backgroundColor: COLORS.secondary,
  },
  currentDot: {
    transform: [{ scale: 1.1 }],
    zIndex: 2,
  },
  checkIcon: {
    position: 'absolute',
    zIndex: 2,
  },
  progressNumber: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 14,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: 15,
    marginTop: 20,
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
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    marginBottom: 25,
    overflow: 'hidden',
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
  },
  activeToggle: {
    backgroundColor: COLORS.secondary,
  },
  toggleText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '500',
  },
  disabledToggle: {
    opacity: 0.5,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 15,
  },
  disabledInput: {
    opacity: 0.7,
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
});