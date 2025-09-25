// ProviderRegistrationScreen.js
import React, { useContext, useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, 
  TextInput, Keyboard, FlatList, Platform, KeyboardAvoidingView, Alert, Linking, Animated
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, FontAwesome } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { AuthContext } from '../context/AuthContext';
import * as Location from 'expo-location';
import { BlurView } from 'expo-blur'; // For background blur effect

// Updated color palette 
const COLORS = {
  primary: '#0A2E36',
  secondary: '#25CED1',
  accent: '#FF6B6B',
  white: '#FFFFFF',
  foam: '#F8FBFD',
  darkTeal: '#0F4C5C',
  gray: '#888',
  lightGray: '#E0E0E0',
  success: '#4CAF50',
  lightBlue: '#E6F7FF',
};

const ProviderRegistrationScreen = ({ navigation }) => {
  const { registerProvider } = useContext(AuthContext);
  const [mobileVerified, setMobileVerified] = useState(false);
  const [panVerified, setPanVerified] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [resendTimeout, setResendTimeout] = useState(0);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState(false);
  
  const [providerData, setProviderData] = useState({
    centerName: '',
    ownerName: '',
    phone: '',
    email: '',
    city: '',
    address: '',
    gstin: '',
    serviceTypes: [],
    panCardNumber: '',
    panCardPhoto: null,
    shopPhotos: [],
    location: null,
  });
  
  const [providerErrors, setProviderErrors] = useState({});
  const otpInputs = useRef([]);
  const scrollViewRef = useRef();

  // Animation refs for success modal
  const bubbleScale = useRef(new Animated.Value(0)).current;
  const bubbleOpacity = useRef(new Animated.Value(0)).current;
  const backgroundOpacity = useRef(new Animated.Value(0)).current;

  // Handle OTP resend timer
  useEffect(() => {
    let timer;
    if (resendTimeout > 0) {
      timer = setTimeout(() => setResendTimeout(resendTimeout - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendTimeout]);

  // Get user location
  const getLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      alert('Permission to access location was denied');
      return;
    }

    let location = await Location.getCurrentPositionAsync({});
    setProviderData(prev => ({
      ...prev,
      location: {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      }
    }));
  };

  useEffect(() => {
    getLocation();
  }, []);

  // Handle success animation
  useEffect(() => {
    if (showSuccess) {
      // Animate background in
      Animated.timing(backgroundOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
      
      // Animate bubble in after slight delay
      setTimeout(() => {
        Animated.parallel([
          Animated.spring(bubbleScale, {
            toValue: 1,
            friction: 6,
            tension: 40,
            useNativeDriver: true,
          }),
          Animated.timing(bubbleOpacity, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          })
        ]).start();
      }, 100);
      
      // Close after 3 seconds
      setTimeout(() => {
        // Animate bubble out
        Animated.parallel([
          Animated.spring(bubbleScale, {
            toValue: 0.8,
            useNativeDriver: true,
          }),
          Animated.timing(bubbleOpacity, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          })
        ]).start(() => {
          // Animate background out
          Animated.timing(backgroundOpacity, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }).start(() => {
            setShowSuccess(false);
            navigation.goBack();
          });
        });
      }, 3000);
    }
  }, [showSuccess]);

  const handleSendOTP = () => {
    if (!providerData.phone || providerData.phone.length < 10) {
      setProviderErrors(prev => ({ ...prev, phone: 'Please enter a valid 10-digit mobile number' }));
      return;
    }
    
    setResendTimeout(60); // 60 seconds resend timeout
  };

  const handleResendOTP = () => {
    if (resendTimeout > 0) return;
    setResendTimeout(60);
  };

  const handleVerifyOTP = () => {
    const enteredOtp = otp.join('');
    if (enteredOtp.length === 6) {
      setMobileVerified(true);
      setOtpError(false);
      setProviderErrors(prev => ({ ...prev, phone: '' }));
    } else {
      setOtpError(true);
    }
  };

  const validatePanNumber = () => {
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    if (panRegex.test(providerData.panCardNumber)) {
      setPanVerified(true);
      setProviderErrors(prev => ({ ...prev, panCardNumber: '' }));
      return true;
    } else {
      setPanVerified(false);
      setProviderErrors(prev => ({ ...prev, panCardNumber: 'Invalid PAN number format' }));
      return false;
    }
  };

  const validateProviderForm = () => {
    const errors = {};
    if (!providerData.centerName.trim()) errors.centerName = 'Center name is required';
    if (!providerData.ownerName.trim()) errors.ownerName = 'Owner name is required';
    if (!mobileVerified) errors.phone = 'Mobile number must be verified';
    if (!providerData.email.trim()) errors.email = 'Email is required';
    if (!providerData.city.trim()) errors.city = 'City is required';
    if (!providerData.address.trim()) errors.address = 'Address is required';
    if (!providerData.location) errors.location = 'Location is required';
    if (providerData.serviceTypes.length === 0) errors.serviceTypes = 'At least one wash type must be selected';
    if (!providerData.panCardPhoto) errors.panCardPhoto = 'PAN card photo is required';
    if (!providerData.panCardNumber) errors.panCardNumber = 'PAN number is required';
    if (!panVerified) errors.panCardNumber = 'PAN number must be verified';
    if (providerData.shopPhotos.length === 0) errors.shopPhotos = 'At least one shop photo is required';
    
    setProviderErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveProvider = () => {
    setProviderErrors({});
    if (!validateProviderForm()) return;
    
    registerProvider(providerData);
    setShowSuccess(true);
  };

  const handleDocumentUpload = async (type) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      setProviderErrors(prev => ({ ...prev, [type]: 'Please allow access to photos to upload documents' }));
      return;
    }

    // Show info about multiple selection on iOS
    if (type === 'shopPhotos' && Platform.OS === 'ios') {
      Alert.alert(
        'Select Multiple Photos', 
        'Tap and hold on the first photo, then tap other photos to select multiple items'
      );
    }

    // Configure image picker options
    const options = {
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsMultipleSelection: type === 'shopPhotos',
      allowsEditing: type !== 'shopPhotos',
      aspect: type === 'panCardPhoto' ? [3, 2] : [4, 3],
    };

    const result = await ImagePicker.launchImageLibraryAsync(options);

    // Handle the image selection result
    if (!result.canceled && result.assets && result.assets.length > 0) {
      if (type === 'shopPhotos') {
        const newPhotos = result.assets.map(asset => asset.uri);
        setProviderData(prev => ({
          ...prev, 
          shopPhotos: [...prev.shopPhotos, ...newPhotos]
        }));
      } else {
        const uri = result.assets[0].uri;
        setProviderData(prev => ({ ...prev, [type]: uri }));
      }
      setProviderErrors(prev => ({ ...prev, [type]: '' }));
    }
  };

  const removeShopPhoto = (index) => {
    const newPhotos = [...providerData.shopPhotos];
    newPhotos.splice(index, 1);
    setProviderData(prev => ({ ...prev, shopPhotos: newPhotos }));
  };

  const handleOtpChange = (text, index) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);
    
    if (text && index < 5 && otpInputs.current[index + 1]) {
      otpInputs.current[index + 1].focus();
    }
  };

  const scrollToFocusedInput = (event) => {
    const layout = event?.nativeEvent?.layout;
    if (layout && layout.y !== undefined) {
      scrollViewRef.current?.scrollTo({
        y: layout.y - 100,
        animated: true,
      });
    }
  };

  const openGoogleMaps = () => {
    if (!providerData.address) {
      Alert.alert('Address Required', 'Please enter your address before opening Google Maps');
      return;
    }
    
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(providerData.address)}`;
    Linking.openURL(url).catch(err => console.error('Failed to open Google Maps:', err));
  };

  // Success Modal
  const SuccessModal = () => {
    if (!showSuccess) return null;
    
    return (
      <Animated.View 
        style={[
          styles.modalContainer,
          { opacity: backgroundOpacity }
        ]}
      >
        <BlurView 
          intensity={80} 
          tint="light"
          style={StyleSheet.absoluteFill}
        />
        
        <Animated.View 
          style={[
            styles.successBubble,
            {
              opacity: bubbleOpacity,
              transform: [{ scale: bubbleScale }]
            }
          ]}
        >
          <View style={styles.bubbleContent}>
            <View style={styles.confettiContainer}>
              <View style={[styles.confetti, styles.confetti1]} />
              <View style={[styles.confetti, styles.confetti2]} />
              <View style={[styles.confetti, styles.confetti3]} />
            </View>
            
            <View style={styles.checkCircle}>
              <Ionicons name="checkmark" size={40} color={COLORS.white} />
            </View>
            
            <Text style={styles.congratsText}>Congratulations!</Text>
            <Text style={styles.subText}>Now you are part of our service</Text>
            
            <View style={styles.pulseCircle} />
          </View>
        </Animated.View>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient 
        colors={[COLORS.primary, COLORS.darkTeal]} 
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Become a Provider</Text>
        <View style={styles.headerIconContainer}>
          <FontAwesome name="handshake-o" size={20} color={COLORS.white} />
        </View>
      </LinearGradient>

      <SuccessModal />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
      >
        <ScrollView 
          ref={scrollViewRef}
          contentContainerStyle={styles.formScroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formHeader}>
            <Text style={styles.formHeaderTitle}>Service Provider Registration</Text>
            <Text style={styles.formHeaderSubtitle}>Fill in your business details to get started</Text>
          </View>
          
          <View style={styles.formSection}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons name="office-building" size={20} color={COLORS.primary} />
              <Text style={styles.sectionLabel}>Business Information</Text>
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Washing Center Name</Text>
              <View style={[styles.inputGroup, providerErrors.centerName && styles.inputGroupError]}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter center name"
                  placeholderTextColor={COLORS.gray}
                  value={providerData.centerName}
                  onChangeText={text => {
                    setProviderData(prev => ({ ...prev, centerName: text }));
                    if (providerErrors.centerName) {
                      setProviderErrors(prev => ({ ...prev, centerName: '' }));
                    }
                  }}
                  returnKeyType="next"
                  onFocus={scrollToFocusedInput}
                />
              </View>
              {providerErrors.centerName && <Text style={styles.errorText}>{providerErrors.centerName}</Text>}
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Owner Name</Text>
              <View style={[styles.inputGroup, providerErrors.ownerName && styles.inputGroupError]}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter owner name"
                  placeholderTextColor={COLORS.gray}
                  value={providerData.ownerName}
                  onChangeText={text => {
                    setProviderData(prev => ({ ...prev, ownerName: text }));
                    if (providerErrors.ownerName) {
                      setProviderErrors(prev => ({ ...prev, ownerName: '' }));
                    }
                  }}
                  returnKeyType="next"
                  onFocus={scrollToFocusedInput}
                />
              </View>
              {providerErrors.ownerName && <Text style={styles.errorText}>{providerErrors.ownerName}</Text>}
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Phone Number</Text>
              <View style={[styles.inputGroup, (providerErrors.phone || providerErrors.phone) && styles.inputGroupError]}>
                <TextInput
                  style={[styles.input, mobileVerified && { color: COLORS.gray }]}
                  placeholder="Enter 10-digit number"
                  placeholderTextColor={COLORS.gray}
                  value={providerData.phone}
                  onChangeText={text => {
                    if (!mobileVerified) {
                      setProviderData(prev => ({ ...prev, phone: text }));
                      setMobileVerified(false);
                      if (providerErrors.phone) {
                        setProviderErrors(prev => ({ ...prev, phone: '' }));
                      }
                    }
                  }}
                  keyboardType="phone-pad"
                  maxLength={10}
                  returnKeyType="next"
                  onFocus={scrollToFocusedInput}
                  editable={!mobileVerified}
                />
                <TouchableOpacity 
                  style={[styles.otpButton, mobileVerified && styles.verifiedButton]}
                  onPress={mobileVerified ? null : handleSendOTP}
                  disabled={mobileVerified}
                >
                  <Text style={styles.otpButtonText}>
                    {mobileVerified ? (
                      <>
                        <Ionicons name="checkmark" size={14} color={COLORS.white} /> Verified
                      </>
                    ) : 'Send OTP'}
                  </Text>
                </TouchableOpacity>
              </View>
              {providerErrors.phone && <Text style={styles.errorText}>{providerErrors.phone}</Text>}
              
              {/* Inline OTP Verification */}
              {!mobileVerified && resendTimeout > 0 && (
                <View style={styles.otpInlineContainer}>
                  <Text style={styles.otpLabel}>Enter OTP</Text>
                  <View style={styles.otpInputsContainer}>
                    {otp.map((digit, index) => (
                      <TextInput
                        key={index}
                        ref={ref => otpInputs.current[index] = ref}
                        style={[
                          styles.otpInput, 
                          otpError && styles.otpInputError,
                          digit && styles.otpInputFilled
                        ]}
                        value={digit}
                        onChangeText={text => handleOtpChange(text, index)}
                        keyboardType="number-pad"
                        maxLength={1}
                        textAlign="center"
                      />
                    ))}
                  </View>
                  
                  <View style={styles.otpButtonsContainer}>
                    <TouchableOpacity 
                      style={styles.resendButton}
                      onPress={handleResendOTP}
                      disabled={resendTimeout > 0}
                    >
                      <Text style={[styles.resendText, resendTimeout > 0 && { color: COLORS.gray }]}>
                        {resendTimeout > 0 ? `Resend in ${resendTimeout}s` : 'Resend OTP'}
                      </Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                      style={styles.verifyButton}
                      onPress={handleVerifyOTP}
                    >
                      <Text style={styles.verifyButtonText}>Verify</Text>
                    </TouchableOpacity>
                  </View>
                  
                  {otpError && (
                    <Text style={[styles.errorText, { textAlign: 'center', marginTop: 10 }]}>
                      Invalid OTP. Please try again.
                    </Text>
                  )}
                </View>
              )}
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Email ID</Text>
              <View style={[styles.inputGroup, providerErrors.email && styles.inputGroupError]}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter email address"
                  placeholderTextColor={COLORS.gray}
                  value={providerData.email}
                  onChangeText={text => {
                    setProviderData(prev => ({ ...prev, email: text }));
                    if (providerErrors.email) {
                      setProviderErrors(prev => ({ ...prev, email: '' }));
                    }
                  }}
                  keyboardType="email-address"
                  returnKeyType="next"
                  onFocus={scrollToFocusedInput}
                />
              </View>
              {providerErrors.email && <Text style={styles.errorText}>{providerErrors.email}</Text>}
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>City</Text>
              <View style={[styles.inputGroup, providerErrors.city && styles.inputGroupError]}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your city"
                  placeholderTextColor={COLORS.gray}
                  value={providerData.city}
                  onChangeText={text => {
                    setProviderData(prev => ({ ...prev, city: text }));
                    if (providerErrors.city) {
                      setProviderErrors(prev => ({ ...prev, city: '' }));
                    }
                  }}
                  returnKeyType="next"
                  onFocus={scrollToFocusedInput}
                />
              </View>
              {providerErrors.city && <Text style={styles.errorText}>{providerErrors.city}</Text>}
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Full Address</Text>
              <View style={[styles.inputGroup, providerErrors.address && styles.inputGroupError]}>
                <TextInput
                  style={[styles.input, { height: 80 }]}
                  placeholder="Enter complete address"
                  placeholderTextColor={COLORS.gray}
                  value={providerData.address}
                  onChangeText={text => {
                    setProviderData(prev => ({ ...prev, address: text }));
                    if (providerErrors.address) {
                      setProviderErrors(prev => ({ ...prev, address: '' }));
                    }
                  }}
                  multiline
                  returnKeyType="next"
                  onFocus={scrollToFocusedInput}
                />
              </View>
              {providerErrors.address && <Text style={styles.errorText}>{providerErrors.address}</Text>}
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Service Center Location</Text>
              <Text style={styles.uploadHint}>Verify your location on Google Maps</Text>
              
              <TouchableOpacity 
                style={[styles.mapButton, providerErrors.location && styles.mapButtonError]}
                onPress={openGoogleMaps}
              >
                {providerData.location ? (
                  <View style={styles.locationPreview}>
                    <MaterialCommunityIcons name="map-marker" size={24} color={COLORS.secondary} />
                    <Text style={styles.locationText}>
                      Lat: {providerData.location.latitude.toFixed(6)}
                      {'\n'}
                      Lng: {providerData.location.longitude.toFixed(6)}
                    </Text>
                  </View>
                ) : (
                  <>
                    <MaterialCommunityIcons name="map" size={32} color={COLORS.primary} />
                    <Text style={styles.documentText}>Tap to open Google Maps</Text>
                  </>
                )}
              </TouchableOpacity>
              {providerErrors.location && <Text style={styles.errorText}>{providerErrors.location}</Text>}
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>GSTIN (Optional)</Text>
              <View style={styles.inputGroup}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter GST number"
                  placeholderTextColor={COLORS.gray}
                  value={providerData.gstin}
                  onChangeText={text => setProviderData(prev => ({ ...prev, gstin: text }))}
                  returnKeyType="next"
                  onFocus={scrollToFocusedInput}
                />
              </View>
            </View>
          </View>
          
          <View style={styles.formSection}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons name="car-wash" size={20} color={COLORS.primary} />
              <Text style={styles.sectionLabel}>Services Offered</Text>
            </View>
            {providerErrors.serviceTypes && <Text style={styles.errorText}>{providerErrors.serviceTypes}</Text>}
            <View style={styles.washTypesContainer}>
              {['Interior', 'Exterior', 'Emergency Service'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.washTypeButton,
                    providerData.serviceTypes.includes(type) && styles.washTypeSelected
                  ]}
                  onPress={() => {
                    setProviderData(prev => {
                      const newTypes = prev.serviceTypes.includes(type)
                        ? prev.serviceTypes.filter(t => t !== type)
                        : [...prev.serviceTypes, type];
                      return { ...prev, serviceTypes: newTypes };
                    });
                    
                    if (providerErrors.serviceTypes) {
                      setProviderErrors(prev => ({ ...prev, serviceTypes: '' }));
                    }
                  }}
                >
                  <Text style={[
                    styles.washTypeText,
                    providerData.serviceTypes.includes(type) && styles.washTypeTextSelected
                  ]}>
                    {type}
                  </Text>
                  {providerData.serviceTypes.includes(type) && (
                    <Ionicons name="checkmark" size={16} color={COLORS.white} style={styles.washTypeIcon} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
          
          <View style={styles.formSection}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons name="credit-card" size={20} color={COLORS.primary} />
              <Text style={styles.sectionLabel}>PAN Card Details</Text>
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>PAN Card Number</Text>
              <View style={[styles.inputGroup, (providerErrors.panCardNumber || !panVerified) && styles.inputGroupError]}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter PAN number"
                  placeholderTextColor={COLORS.gray}
                  value={providerData.panCardNumber}
                  onChangeText={text => {
                    setProviderData(prev => ({ ...prev, panCardNumber: text.toUpperCase() }));
                    setPanVerified(false);
                    if (providerErrors.panCardNumber) {
                      setProviderErrors(prev => ({ ...prev, panCardNumber: '' }));
                    }
                  }}
                  returnKeyType="done"
                  onFocus={scrollToFocusedInput}
                />
                <TouchableOpacity 
                  style={[styles.verifyButton, panVerified && styles.verifiedButton]}
                  onPress={validatePanNumber}
                >
                  <Text style={styles.verifyButtonText}>
                    {panVerified ? (
                      <>
                        <Ionicons name="checkmark" size={14} color={COLORS.white} /> Verified
                      </>
                    ) : 'Verify'}
                  </Text>
                </TouchableOpacity>
              </View>
              {providerErrors.panCardNumber && <Text style={styles.errorText}>{providerErrors.panCardNumber}</Text>}
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>PAN Card Photo</Text>
              <Text style={styles.uploadHint}>Upload a clear photo of your PAN card</Text>
              <TouchableOpacity 
                style={[styles.documentCard, providerErrors.panCardPhoto && styles.documentCardError]}
                onPress={() => handleDocumentUpload('panCardPhoto')}
              >
                {providerData.panCardPhoto ? (
                  <Image 
                    source={{ uri: providerData.panCardPhoto }} 
                    style={styles.documentImage}
                  />
                ) : (
                  <>
                    <MaterialCommunityIcons name="file-upload" size={32} color={COLORS.primary} />
                    <Text style={styles.documentText}>Tap to upload PAN Card</Text>
                  </>
                )}
              </TouchableOpacity>
              {providerErrors.panCardPhoto && <Text style={styles.errorText}>{providerErrors.panCardPhoto}</Text>}
            </View>
          </View>
          
          <View style={styles.formSection}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons name="image-multiple" size={20} color={COLORS.primary} />
              <Text style={styles.sectionLabel}>Shop Photos</Text>
            </View>
            {providerErrors.shopPhotos && <Text style={styles.errorText}>{providerErrors.shopPhotos}</Text>}
            
            <Text style={styles.uploadHint}>Upload multiple photos of your shop/facility</Text>
            <View style={styles.photosContainer}>
              {providerData.shopPhotos.length > 0 ? (
                <FlatList
                  horizontal
                  data={providerData.shopPhotos}
                  keyExtractor={(item, index) => `photo-${index}-${Date.now()}`}
                  renderItem={({ item, index }) => (
                    <View style={styles.photoItem}>
                      <Image source={{ uri: item }} style={styles.shopPhoto} />
                      <TouchableOpacity 
                        style={styles.removePhotoButton}
                        onPress={() => removeShopPhoto(index)}
                      >
                        <Ionicons name="close" size={16} color={COLORS.white} />
                      </TouchableOpacity>
                    </View>
                  )}
                  contentContainerStyle={styles.photosList}
                />
              ) : (
                <TouchableOpacity 
                  style={styles.documentCard}
                  onPress={() => handleDocumentUpload('shopPhotos')}
                >
                  <MaterialCommunityIcons name="camera-plus" size={32} color={COLORS.primary} />
                  <Text style={styles.documentText}>Tap to add shop photos</Text>
                </TouchableOpacity>
              )}
              
              {providerData.shopPhotos.length > 0 && (
                <TouchableOpacity 
                  style={styles.addMoreButton}
                  onPress={() => handleDocumentUpload('shopPhotos')}
                >
                  <Ionicons name="add" size={24} color={COLORS.primary} />
                  <Text style={styles.addMoreText}>Add More Photos</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
          
          <View style={styles.formButtons}>
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.submitButton}
              onPress={handleSaveProvider}
            >
              <Text style={styles.submitButtonText}>Submit Application</Text>
              <Ionicons name="send" size={18} color={COLORS.white} style={{ marginLeft: 10 }} />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.foam,
  },
  header: {
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 55 : 45,
    paddingBottom: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
    zIndex: 10,
  },
  backButton: {
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  headerIconContainer: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 8,
    borderRadius: 20,
  },
  formScroll: {
    padding: 20,
    paddingBottom: 40,
  },
  formHeader: {
    marginBottom: 20,
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  formHeaderTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  formHeaderSubtitle: {
    color: COLORS.gray,
    textAlign: 'center',
    fontSize: 16,
    lineHeight: 22,
  },
  formSection: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
    marginBottom: 25,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.foam,
    paddingBottom: 15,
  },
  sectionLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    marginLeft: 10,
  },
  inputContainer: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 8,
    marginLeft: 5,
  },
  uploadHint: {
    fontSize: 13,
    color: COLORS.gray,
    marginBottom: 10,
    marginLeft: 5,
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightBlue,
    borderRadius: 15,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#e1f5fe',
  },
  inputGroupError: {
    borderColor: COLORS.accent,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: COLORS.primary,
    paddingVertical: 15,
    paddingLeft: 5,
  },
  otpButton: {
    backgroundColor: COLORS.secondary,
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 10,
    minWidth: 100,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  verifyButton: {
    backgroundColor: COLORS.darkTeal,
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 10,
    minWidth: 100,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  verifiedButton: {
    backgroundColor: COLORS.success,
  },
  otpButtonText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 14,
  },
  verifyButtonText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 14,
  },
  washTypesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 5,
  },
  washTypeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.foam,
    borderRadius: 30,
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginRight: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  washTypeSelected: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.primary,
  },
  washTypeText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  washTypeTextSelected: {
    color: COLORS.white,
    fontWeight: '600',
  },
  washTypeIcon: {
    marginLeft: 8,
  },
  documentCard: {
    width: '100%',
    height: 150,
    backgroundColor: COLORS.lightBlue,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e1f5fe',
    borderStyle: 'dashed',
  },
  documentCardError: {
    borderColor: COLORS.accent,
  },
  documentImage: {
    width: '100%',
    height: '100%',
    borderRadius: 15,
  },
  documentText: {
    color: COLORS.primary,
    marginTop: 12,
    fontWeight: '500',
    textAlign: 'center',
    fontSize: 13,
  },
  photosContainer: {
    marginTop: 5,
  },
  photosList: {
    paddingBottom: 10,
  },
  photoItem: {
    position: 'relative',
    marginRight: 15,
  },
  shopPhoto: {
    width: 150,
    height: 150,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
  },
  removePhotoButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: COLORS.accent,
    borderRadius: 20,
    width: 26,
    height: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 15,
    marginTop: 15,
    backgroundColor: COLORS.foam,
  },
  addMoreText: {
    color: COLORS.primary,
    fontWeight: '600',
    marginLeft: 8,
  },
  formButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  cancelButton: {
    flex: 1,
    padding: 18,
    backgroundColor: COLORS.white,
    borderRadius: 15,
    alignItems: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 16,
  },
  submitButton: {
    flex: 2,
    padding: 18,
    backgroundColor: COLORS.secondary,
    borderRadius: 15,
    alignItems: 'center',
    elevation: 3,
    flexDirection: 'row',
    justifyContent: 'center',
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  submitButtonText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 16,
  },
  // OTP Inline Styles
  otpInlineContainer: {
    backgroundColor: COLORS.foam,
    borderRadius: 15,
    padding: 20,
    marginTop: 15,
  },
  otpLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 15,
    textAlign: 'center',
  },
  otpInputsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  otpInput: {
    width: 45,
    height: 50,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    borderRadius: 12,
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    backgroundColor: COLORS.white,
  },
  otpInputFilled: {
    borderColor: COLORS.secondary,
    backgroundColor: '#e6f7ff',
  },
  otpInputError: {
    borderColor: COLORS.accent,
  },
  errorText: {
    color: COLORS.accent,
    fontSize: 13,
    marginTop: 5,
    marginBottom: 5,
    paddingLeft: 8,
  },
  otpButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resendButton: {
    padding: 10,
  },
  resendText: {
    color: COLORS.secondary,
    fontWeight: '600',
    fontSize: 14,
  },
  // Map Styles
  mapButton: {
    width: '100%',
    height: 120,
    backgroundColor: COLORS.lightBlue,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e1f5fe',
    borderStyle: 'dashed',
  },
  mapButtonError: {
    borderColor: COLORS.accent,
  },
  locationPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
  },
  locationText: {
    color: COLORS.primary,
    marginLeft: 10,
    fontWeight: '500',
    fontSize: 14,
  },
  // Success Modal Styles
  modalContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successBubble: {
    backgroundColor: 'white',
    borderRadius: 200,
    width: 280,
    height: 280,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.3,
    shadowRadius: 30,
    elevation: 20,
  },
  bubbleContent: {
    alignItems: 'center',
  },
  checkCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.success,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    zIndex: 10,
  },
  congratsText: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: 10,
  },
  subText: {
    fontSize: 18,
    color: COLORS.darkTeal,
    textAlign: 'center',
    lineHeight: 24,
  },
  pulseCircle: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
  },
  confettiContainer: {
    position: 'absolute',
    top: -40,
    left: 0,
    right: 0,
    bottom: 0,
  },
  confetti: {
    position: 'absolute',
    width: 15,
    height: 15,
    backgroundColor: '#FFD700',
    borderRadius: 2,
    transform: [{ rotate: '45deg' }],
  },
  confetti1: {
    top: 20,
    left: 30,
    backgroundColor: '#FF6B6B',
  },
  confetti2: {
    top: 10,
    right: 40,
    backgroundColor: '#25CED1',
  },
  confetti3: {
    bottom: 30,
    left: 50,
    backgroundColor: '#FFD166',
  },
});

export default ProviderRegistrationScreen;