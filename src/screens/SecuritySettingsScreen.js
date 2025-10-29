import React, { useState, useEffect, useRef } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  Switch, TextInput, Alert, Platform, Animated, Easing 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Ionicons, Feather } from '@expo/vector-icons';

const COLORS = {
  primary: '#0A2E36',
  secondary: '#25CED1',
  accent: '#FF6B6B',
  white: '#FFFFFF',
  foam: '#F4FAFF',
  darkTeal: '#0F4C5C',
  gray: '#888',
  lightGray: '#E0E0E0',
};

const SecuritySettingsScreen = ({ navigation }) => {
  const [appLockEnabled, setAppLockEnabled] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showEmailToProviders, setShowEmailToProviders] = useState(true);
  const [activeTab, setActiveTab] = useState('security');
  
  // Animation values
  const scaleValue = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const tabIndicatorPos = useRef(new Animated.Value(0)).current;

  // Tab positions for indicator animation
  const tabPositions = {
    security: 0,
    privacy: 1,
    legal: 2
  };

  useEffect(() => {
    // Fade-in animation on mount
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();

    // Tab indicator animation
    Animated.spring(tabIndicatorPos, {
      toValue: tabPositions[activeTab] * 33.33,
      damping: 12,
      useNativeDriver: true,
    }).start();
  }, [activeTab]);

  const securityFeatures = [
    { 
      icon: 'lock', 
      title: 'App Lock', 
      description: 'Require PIN or biometric to open the app',
      action: <Switch 
        value={appLockEnabled} 
        onValueChange={setAppLockEnabled}
        trackColor={{ false: COLORS.lightGray, true: COLORS.secondary }}
        thumbColor={appLockEnabled ? COLORS.white : COLORS.foam}
      /> 
    }
  ];

  const handlePressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const handlePasswordChange = () => {
    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "Passwords don't match");
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return;
    }
    
    // Animation on success
    Animated.sequence([
      Animated.timing(scaleValue, {
        toValue: 1.1,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(scaleValue, {
        toValue: 1,
        friction: 5,
        tension: 30,
        useNativeDriver: true,
      })
    ]).start(() => {
      Alert.alert("Success", "Password changed successfully!");
      navigation.goBack();
    });
  };

  const showTermsAndConditions = () => {
    Alert.alert(
      "Terms & Conditions",
      "For Users:\n\nBy using our service, you agree to:\n- Maintain accurate account information\n- Respect provider boundaries and policies\n- Pay for services rendered promptly\n- Protect your account credentials\n\nFor Service Providers:\n\nYou must:\n- Maintain professional conduct at all times\n- Respect user privacy and confidentiality\n- Adhere to platform guidelines for service delivery\n- Provide accurate service descriptions\n- Respond promptly to service requests\n\nViolations may result in account suspension.",
      [
        { text: "I Understand", style: "cancel" }
      ]
    );
  };

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      {/* Header with gradient */}
      <LinearGradient 
        colors={[COLORS.primary, COLORS.darkTeal]} 
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Security & Privacy</Text>
        <View style={{ width: 24 }} />
      </LinearGradient>

      {/* Tab Navigation with animated indicator */}
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={styles.tabButton}
          onPress={() => setActiveTab('security')}
          activeOpacity={0.7}
        >
          <Text style={[styles.tabText, activeTab === 'security' && styles.activeTabText]}>
            Security
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.tabButton}
          onPress={() => setActiveTab('privacy')}
          activeOpacity={0.7}
        >
          <Text style={[styles.tabText, activeTab === 'privacy' && styles.activeTabText]}>
            Privacy
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.tabButton}
          onPress={() => setActiveTab('legal')}
          activeOpacity={0.7}
        >
          <Text style={[styles.tabText, activeTab === 'legal' && styles.activeTabText]}>
            Legal
          </Text>
        </TouchableOpacity>
        
        <Animated.View 
          style={[
            styles.tabIndicator,
            { 
              transform: [{ 
                translateX: tabIndicatorPos.interpolate({
                  inputRange: [0, 33.33, 66.66],
                  outputRange: [0, 120, 240]
                }) 
              }] 
            }
          ]} 
        />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Security Features Section */}
        {activeTab === 'security' && (
          <>
            <Text style={styles.sectionTitle}>Security Features</Text>
            <View style={styles.card}>
              {securityFeatures.map((feature, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={[styles.featureItem, index < securityFeatures.length - 1 && styles.borderBottom]}
                  activeOpacity={0.8}
                >
                  <View style={[styles.featureIconContainer, { backgroundColor: COLORS.secondary }]}>
                    <MaterialCommunityIcons name={feature.icon} size={24} color={COLORS.white} />
                  </View>
                  <View style={styles.featureText}>
                    <Text style={styles.featureTitle}>{feature.title}</Text>
                    <Text style={styles.featureDescription}>{feature.description}</Text>
                  </View>
                  {feature.action}
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.sectionTitle, { marginTop: 30 }]}>Change Password</Text>
            <View style={styles.card}>
              <View style={styles.inputContainer}>
                <View style={styles.labelContainer}>
                  <Feather name="lock" size={16} color={COLORS.gray} />
                  <Text style={styles.inputLabel}>Current Password</Text>
                </View>
                <View style={styles.passwordInput}>
                  <TextInput
                    style={styles.input}
                    secureTextEntry={!passwordVisible}
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    placeholder="Enter current password"
                    placeholderTextColor={COLORS.lightGray}
                  />
                  <TouchableOpacity 
                    onPress={() => setPasswordVisible(!passwordVisible)}
                    activeOpacity={0.7}
                  >
                    <Ionicons 
                      name={passwordVisible ? "eye-off" : "eye"} 
                      size={20} 
                      color={COLORS.gray} 
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.inputContainer}>
                <View style={styles.labelContainer}>
                  <Feather name="key" size={16} color={COLORS.gray} />
                  <Text style={styles.inputLabel}>New Password</Text>
                </View>
                <TextInput
                  style={styles.input}
                  secureTextEntry={!passwordVisible}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="Enter new password"
                  placeholderTextColor={COLORS.lightGray}
                />
              </View>

              <View style={styles.inputContainer}>
                <View style={styles.labelContainer}>
                  <Feather name="check-circle" size={16} color={COLORS.gray} />
                  <Text style={styles.inputLabel}>Confirm Password</Text>
                </View>
                <TextInput
                  style={styles.input}
                  secureTextEntry={!passwordVisible}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Confirm new password"
                  placeholderTextColor={COLORS.lightGray}
                />
              </View>

              <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
                <TouchableOpacity 
                  style={styles.saveButton}
                  onPress={handlePasswordChange}
                  onPressIn={handlePressIn}
                  onPressOut={handlePressOut}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={[COLORS.primary, COLORS.darkTeal]}
                    style={styles.saveButtonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <Text style={styles.saveButtonText}>Update Password</Text>
                    <MaterialCommunityIcons 
                      name="lock-reset" 
                      size={20} 
                      color={COLORS.white} 
                      style={{ marginLeft: 10 }} 
                    />
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            </View>
          </>
        )}

        {/* Privacy Settings Section */}
        {activeTab === 'privacy' && (
          <>
            <Text style={styles.sectionTitle}>Privacy Settings</Text>
            <View style={styles.card}>
              <TouchableOpacity 
                style={styles.privacyOption}
                onPress={() => setShowEmailToProviders(!showEmailToProviders)}
                activeOpacity={0.8}
              >
                <View style={[styles.privacyIcon, { backgroundColor: COLORS.accent }]}>
                  <MaterialCommunityIcons name="email" size={20} color={COLORS.white} />
                </View>
                <View style={styles.privacyTextContainer}>
                  <Text style={styles.privacyTitle}>Show email to providers</Text>
                  <Text style={styles.privacyDescription}>Allow service providers to see your email address</Text>
                </View>
                <Switch 
                  value={showEmailToProviders} 
                  onValueChange={setShowEmailToProviders}
                  trackColor={{ false: COLORS.lightGray, true: COLORS.secondary }}
                  thumbColor={showEmailToProviders ? COLORS.white : COLORS.foam}
                />
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.privacyOption, { marginTop: 20 }]}
                activeOpacity={0.8}
              >
                <View style={[styles.privacyIcon, { backgroundColor: COLORS.primary }]}>
                  <MaterialCommunityIcons name="account" size={20} color={COLORS.white} />
                </View>
                <View style={styles.privacyTextContainer}>
                  <Text style={styles.privacyTitle}>Profile visibility</Text>
                  <Text style={styles.privacyDescription}>Control who can see your profile information</Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color={COLORS.gray} />
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.privacyOption, { marginTop: 20 }]}
                activeOpacity={0.8}
              >
                <View style={[styles.privacyIcon, { backgroundColor: COLORS.secondary }]}>
                  <MaterialCommunityIcons name="map-marker" size={20} color={COLORS.white} />
                </View>
                <View style={styles.privacyTextContainer}>
                  <Text style={styles.privacyTitle}>Location services</Text>
                  <Text style={styles.privacyDescription}>Manage how we use your location information</Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color={COLORS.gray} />
              </TouchableOpacity>
            </View>
            
            <Text style={[styles.sectionTitle, { marginTop: 30 }]}>Data Management</Text>
            <View style={styles.card}>
              <TouchableOpacity style={styles.dataOption} activeOpacity={0.8}>
                <View style={[styles.dataIcon, { backgroundColor: COLORS.primary }]}>
                  <MaterialCommunityIcons name="download" size={20} color={COLORS.white} />
                </View>
                <Text style={styles.dataText}>Download your data</Text>
                <Ionicons name="chevron-forward" size={24} color={COLORS.gray} />
              </TouchableOpacity>
              
              <View style={styles.divider} />
              
              <TouchableOpacity style={styles.dataOption} activeOpacity={0.8}>
                <View style={[styles.dataIcon, { backgroundColor: COLORS.accent }]}>
                  <MaterialCommunityIcons name="delete" size={20} color={COLORS.white} />
                </View>
                <Text style={styles.dataText}>Delete account</Text>
                <Ionicons name="chevron-forward" size={24} color={COLORS.gray} />
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* Legal Section */}
        {activeTab === 'legal' && (
          <>
            <Text style={styles.sectionTitle}>Legal Information</Text>
            <View style={styles.card}>
              <TouchableOpacity 
                style={styles.legalOption}
                onPress={showTermsAndConditions}
                activeOpacity={0.8}
              >
                <View style={[styles.legalIcon, { backgroundColor: COLORS.primary }]}>
                  <MaterialCommunityIcons name="file-document" size={20} color={COLORS.white} />
                </View>
                <View style={styles.legalTextContainer}>
                  <Text style={styles.legalTitle}>Terms & Conditions</Text>
                  <Text style={styles.legalDescription}>
                    Includes agreements for both users and service providers
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color={COLORS.gray} />
              </TouchableOpacity>
              
              <View style={styles.divider} />
              
              <TouchableOpacity 
                style={styles.legalOption}
                activeOpacity={0.8}
              >
                <View style={[styles.legalIcon, { backgroundColor: COLORS.secondary }]}>
                  <MaterialCommunityIcons name="shield" size={20} color={COLORS.white} />
                </View>
                <View style={styles.legalTextContainer}>
                  <Text style={styles.legalTitle}>Privacy Policy</Text>
                  <Text style={styles.legalDescription}>
                    How we collect, use, and protect your information
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color={COLORS.gray} />
              </TouchableOpacity>
              
              <View style={styles.divider} />
              
              <TouchableOpacity 
                style={styles.legalOption}
                activeOpacity={0.8}
              >
                <View style={[styles.legalIcon, { backgroundColor: COLORS.darkTeal }]}>
                  <MaterialCommunityIcons name="scale-balance" size={20} color={COLORS.white} />
                </View>
                <View style={styles.legalTextContainer}>
                  <Text style={styles.legalTitle}>Legal Compliance</Text>
                  <Text style={styles.legalDescription}>
                    Our commitment to regulatory requirements
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color={COLORS.gray} />
              </TouchableOpacity>
            </View>
            
            <View style={styles.infoCard}>
              <MaterialCommunityIcons name="shield-check" size={40} color={COLORS.secondary} />
              <Text style={styles.infoTitle}>Your Security Matters</Text>
              <Text style={styles.infoDescription}>
                We use industry-standard encryption to protect your data and regularly audit our security practices.
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.foam,
  },
  header: {
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 45,
    paddingBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 15,
    zIndex: 10,
  },
  backButton: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 0.5,
    fontFamily: Platform.OS === 'ios' ? 'Helvetica Neue' : 'sans-serif',
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 15,
    paddingTop: 20,
    paddingBottom: 15,
    backgroundColor: COLORS.foam,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
    position: 'relative',
  },
  tabButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    zIndex: 2,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray,
  },
  activeTabText: {
    color: COLORS.primary,
    fontWeight: '800',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 10,
    height: 3,
    width: 80,
    backgroundColor: COLORS.secondary,
    borderRadius: 3,
    zIndex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 20,
    marginTop: 10,
    letterSpacing: -0.5,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 24,
    shadowColor: COLORS.gray,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 5,
    marginBottom: 20,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  borderBottom: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  featureIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: COLORS.gray,
    lineHeight: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  inputLabel: {
    fontSize: 14,
    color: COLORS.gray,
    marginLeft: 8,
    fontWeight: '600',
  },
  passwordInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    borderRadius: 14,
    paddingHorizontal: 18,
    backgroundColor: COLORS.foam,
  },
  input: {
    flex: 1,
    height: 52,
    fontSize: 16,
    color: COLORS.primary,
    paddingVertical: 15,
  },
  saveButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 10,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  saveButtonGradient: {
    padding: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    flexDirection: 'row',
  },
  saveButtonText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 17,
    letterSpacing: 0.5,
  },
  privacyOption: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  privacyIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  privacyTextContainer: {
    flex: 1,
  },
  privacyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
  },
  privacyDescription: {
    fontSize: 13,
    color: COLORS.gray,
    marginTop: 4,
  },
  legalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
  },
  legalIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  legalTextContainer: {
    flex: 1,
  },
  legalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
  },
  legalDescription: {
    fontSize: 13,
    color: COLORS.gray,
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.lightGray,
    marginVertical: 8,
  },
  dataOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  dataIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  dataText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
  infoCard: {
    backgroundColor: 'rgba(37, 206, 209, 0.1)',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(37, 206, 209, 0.2)',
    marginTop: 20,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
    marginTop: 15,
    marginBottom: 10,
    textAlign: 'center',
  },
  infoDescription: {
    fontSize: 14,
    color: COLORS.gray,
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default SecuritySettingsScreen;