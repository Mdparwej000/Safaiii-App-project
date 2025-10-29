import React, { useContext, useState, useEffect, useRef } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, 
  TextInput, Alert, KeyboardAvoidingView, Platform, Animated, Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { AuthContext } from '../context/AuthContext';
import { BookingContext } from '../context/BookingContext';

const { width, height } = Dimensions.get('window');
const isSmallScreen = width < 375;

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

const ProfileScreen = ({ navigation }) => {
  const { isAuthenticated, user, logout, updateUser } = useContext(AuthContext);
  const { bookings } = useContext(BookingContext);
  const [editing, setEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [successMessage, setSuccessMessage] = useState('');
  const [activeTool, setActiveTool] = useState(null);
  
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    avatar: null,
  });

  useEffect(() => {
    const anim = Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, []);

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        avatar: user.avatar || null,
      });
    }
  }, [user]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const handleAvatarUpload = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Please allow access to photos to upload profile picture');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const newAvatar = result.assets[0].uri;
      setProfileData(prev => ({ ...prev, avatar: newAvatar }));
      updateUser({ avatar: newAvatar });
      showSuccess('Profile picture updated!');
    }
  };

  const handleSaveProfile = () => {
    if (!profileData.name.trim()) {
      showError('Please enter your name');
      return;
    }
    
    updateUser(profileData);
    setEditing(false);
    showSuccess('Profile updated successfully!');
  };

  const showSuccess = (message) => {
    setSuccessMessage(message);
  };

  const showError = (message) => {
    Alert.alert('Validation Error', message);
  };

  const handleEditBusiness = () => {
    navigation.navigate('ProviderRegistration', { 
      isEditMode: true,
      existingData: user.providerDetails 
    });
  };

  const handleDeactivateService = () => {
    Alert.alert(
      "Deactivate Service Center",
      "Your service center will take 2 days to be fully deactivated. Are you sure you want to proceed?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        { 
          text: "Deactivate", 
          style: "destructive",
          onPress: () => {
            showSuccess('Service center deactivation initiated');
          }
        }
      ]
    );
  };

  const handleToolPress = (tool) => {
    setActiveTool(activeTool === tool ? null : tool);
  };

  // Tool content components
  const AvailabilityContent = () => {
    return (
      <Animated.View style={[styles.toolDetails, { opacity: fadeAnim }]}>
        <Text style={styles.toolDetailTitle}>Opening Hours</Text>
        <Text style={styles.toolDetailText}>Monday-Friday: 9AM - 6PM</Text>
        <Text style={styles.toolDetailText}>Saturday: 10AM - 4PM</Text>
        <Text style={styles.toolDetailText}>Sunday: Closed</Text>
      </Animated.View>
    );
  };

  const AnalyticsContent = () => {
    return (
      <Animated.View style={[styles.toolDetails, { opacity: fadeAnim }]}>
        <Text style={styles.toolDetailTitle}>This Week</Text>
        <View style={styles.chartContainer}>
          {[12, 15, 10, 8, 14, 7, 5].map((height, index) => (
            <View key={index} style={styles.chartBarContainer}>
              <LinearGradient
                colors={[COLORS.secondary, COLORS.darkTeal]}
                style={[styles.chartBar, { height: height * 5 }]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              />
              <Text style={styles.chartLabel}>{['M', 'T', 'W', 'T', 'F', 'S', 'S'][index]}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.toolDetailText}>Completed: 12 bookings</Text>
        <Text style={styles.toolDetailText}>Revenue: $1,200</Text>
        <Text style={styles.toolDetailText}>New clients: 5</Text>
      </Animated.View>
    );
  };

  const RatingsContent = () => {
    return (
      <Animated.View style={[styles.toolDetails, { opacity: fadeAnim }]}>
        <Text style={styles.toolDetailTitle}>Current Rating</Text>
        <Text style={styles.toolDetailText}>4.8 ★ (24 reviews)</Text>
        <Text style={styles.toolDetailText}>Recent: "Excellent service!"</Text>
      </Animated.View>
    );
  };

  const EarningsContent = () => {
    return (
      <Animated.View style={[styles.toolDetails, { opacity: fadeAnim }]}>
        <Text style={styles.toolDetailTitle}>This Month</Text>
        <Text style={styles.toolDetailText}>Total: $4,800</Text>
        <Text style={styles.toolDetailText}>Avg/day: $160</Text>
        <Text style={styles.toolDetailText}>Projected: $5,200</Text>
      </Animated.View>
    );
  };

  const renderStatsCard = (icon, label, value) => (
    <LinearGradient
      colors={[COLORS.white, COLORS.foam]}
      style={styles.statCard}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <LinearGradient
        colors={[COLORS.secondary, COLORS.darkTeal]}
        style={styles.statIconContainer}
      >
        <MaterialCommunityIcons name={icon} size={22} color={COLORS.white} />
      </LinearGradient>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </LinearGradient>
  );

  const AccountSection = () => (
    <>
      <LinearGradient
        colors={[COLORS.foam, COLORS.white]}
        style={styles.section}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Account Settings</Text>
        </View>
        
        <MenuButton 
          icon="shield-lock" 
          label="Security & Privacy"
          onPress={() => navigation.navigate('SecuritySettings')}
          color={COLORS.secondary}
        />
        <MenuButton 
          icon="credit-card-chip" 
          label="Payment Methods"
          onPress={() => navigation.navigate('PaymentMethods')}
          color={COLORS.darkTeal}
        />
        <MenuButton 
          icon="bell" 
          label="Notification Preferences"
          onPress={() => navigation.navigate('NotificationSettings')}
          color={COLORS.secondary}
        />
        <MenuButton 
          icon="help-circle" 
          label="Help Center"
          onPress={() => navigation.navigate('HelpCenter')}
          color={COLORS.accent}
        />
      </LinearGradient>
      
      <TouchableOpacity onPress={logout} style={styles.logoutButtonContainer}>
        <LinearGradient
          colors={[COLORS.accent, '#FF8E8E']}
          style={styles.logoutButton}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.logoutText}>Log Out</Text>
          <Ionicons name="log-out" size={20} color={COLORS.white} />
        </LinearGradient>
      </TouchableOpacity>
    </>
  );

  const ProviderDashboard = () => {
    const providerStats = user.providerDetails || {};
    
    const providerMetrics = {
      bookings: bookings.filter(b => b.status === 'completed').length,
      rating: providerStats.rating || '4.8',
      clients: new Set(bookings.map(b => b.userId)).size
    };
    
    return (
      <View style={{ marginTop: 20 }}>
        <LinearGradient
          colors={[COLORS.darkTeal, COLORS.primary]}
          style={styles.providerHeader}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.providerHeaderContent}>
            <View style={styles.providerHeaderText}>
              <Text style={styles.providerHeaderTitle}>Service Center</Text>
              <Text style={styles.providerHeaderSubtitle}>{providerStats.centerName}</Text>
            </View>
            
            <TouchableOpacity 
              style={styles.editBusinessButton}
              onPress={handleEditBusiness}
            >
              <Ionicons name="create" size={20} color={COLORS.white} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.statsContainer}>
            {renderStatsCard('calendar-check', 'Bookings', providerMetrics.bookings)}
            {renderStatsCard('star', 'Rating', providerMetrics.rating)}
            {renderStatsCard('account-group', 'Clients', providerMetrics.clients)}
          </View>
        </LinearGradient>
        
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'personal' && styles.activeTab]}
            onPress={() => setActiveTab('personal')}
          >
            <Text style={[styles.tabText, activeTab === 'personal' && styles.activeTabText]}>
              Personal
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'business' && styles.activeTab]}
            onPress={() => setActiveTab('business')}
          >
            <Text style={[styles.tabText, activeTab === 'business' && styles.activeTabText]}>
              Business
            </Text>
          </TouchableOpacity>
        </View>
        
        {activeTab === 'personal' ? (
          <LinearGradient
            colors={[COLORS.foam, COLORS.white]}
            style={styles.section}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Personal Details</Text>
              <TouchableOpacity 
                style={styles.editButton}
                onPress={() => setEditing(true)}
              >
                <Ionicons name="create" size={20} color={COLORS.primary} />
              </TouchableOpacity>
            </View>
            
            <InfoRow 
              icon="account" 
              label="Name" 
              value={profileData.name}
              editable={editing}
              onChange={text => setProfileData(prev => ({ ...prev, name: text }))}
            />
            <InfoRow 
              icon="email" 
              label="Email" 
              value={profileData.email}
              editable={editing}
              onChange={text => setProfileData(prev => ({ ...prev, email: text }))}
            />
            <InfoRow 
              icon="phone" 
              label="Phone" 
              value={profileData.phone}
              editable={editing}
              onChange={text => setProfileData(prev => ({ ...prev, phone: text }))}
            />
            
            {editing && (
              <TouchableOpacity 
                style={styles.saveButton}
                onPress={handleSaveProfile}
              >
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </TouchableOpacity>
            )}
            
            <AccountSection />
          </LinearGradient>
        ) : (
          <>
            <LinearGradient
              colors={[COLORS.foam, COLORS.white]}
              style={styles.section}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Business Details</Text>
              </View>
              
              <BusinessInfoRow 
                icon="office-building" 
                label="Center Name" 
                value={providerStats.centerName}
              />
              <BusinessInfoRow 
                icon="account" 
                label="Owner Name" 
                value={providerStats.ownerName}
              />
              <BusinessInfoRow 
                icon="phone" 
                label="Business Phone" 
                value={providerStats.phone}
              />
              <BusinessInfoRow 
                icon="map-marker" 
                label="Address" 
                value={providerStats.address}
              />
              <BusinessInfoRow 
                icon="city" 
                label="City" 
                value={providerStats.city}
              />
              
              <View style={[styles.sectionHeader, { marginTop: 20 }]}>
                <Text style={styles.sectionTitle}>Services Offered</Text>
              </View>
              
              <View style={styles.servicesContainer}>
                {providerStats.serviceTypes?.map((service, index) => (
                  <LinearGradient
                    key={index}
                    colors={[COLORS.secondary, COLORS.darkTeal]}
                    style={styles.servicePill}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Text style={styles.serviceText}>{service}</Text>
                  </LinearGradient>
                ))}
                
                {providerStats.serviceTypes?.length === 0 && (
                  <Text style={styles.noServicesText}>No services added yet</Text>
                )}
              </View>
            </LinearGradient>
            
            <LinearGradient
              colors={[COLORS.foam, COLORS.white]}
              style={styles.section}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Business Tools</Text>
              </View>
              
              <View style={styles.toolsContainer}>
                <View style={styles.toolRow}>
                  <TouchableOpacity 
                    style={[
                      styles.toolButton,
                      activeTool === 'availability' && styles.activeToolButton
                    ]} 
                    onPress={() => handleToolPress('availability')}
                  >
                    <LinearGradient
                      colors={activeTool === 'availability' ? 
                        [COLORS.primary, COLORS.darkTeal] : 
                        [COLORS.secondary, COLORS.darkTeal]}
                      style={styles.toolIconContainer}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    >
                      <MaterialCommunityIcons 
                        name="calendar-multiselect" 
                        size={24} 
                        color={COLORS.white} 
                      />
                    </LinearGradient>
                    <Text style={[
                      styles.toolText,
                      activeTool === 'availability' && styles.activeToolText
                    ]}>Availability</Text>
                  </TouchableOpacity>
                  
                  {activeTool === 'availability' && <AvailabilityContent />}
                </View>
                
                <View style={styles.toolRow}>
                  <TouchableOpacity 
                    style={[
                      styles.toolButton,
                      activeTool === 'analytics' && styles.activeToolButton
                    ]} 
                    onPress={() => handleToolPress('analytics')}
                  >
                    <LinearGradient
                      colors={activeTool === 'analytics' ? 
                        [COLORS.primary, COLORS.darkTeal] : 
                        [COLORS.secondary, COLORS.darkTeal]}
                      style={styles.toolIconContainer}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    >
                      <MaterialCommunityIcons 
                        name="chart-box" 
                        size={24} 
                        color={COLORS.white} 
                      />
                    </LinearGradient>
                    <Text style={[
                      styles.toolText,
                      activeTool === 'analytics' && styles.activeToolText
                    ]}>Analytics</Text>
                  </TouchableOpacity>
                  
                  {activeTool === 'analytics' && <AnalyticsContent />}
                </View>
                
                <View style={styles.toolRow}>
                  <TouchableOpacity 
                    style={[
                      styles.toolButton,
                      activeTool === 'ratings' && styles.activeToolButton
                    ]} 
                    onPress={() => handleToolPress('ratings')}
                  >
                    <LinearGradient
                      colors={activeTool === 'ratings' ? 
                        [COLORS.primary, COLORS.darkTeal] : 
                        [COLORS.secondary, COLORS.darkTeal]}
                      style={styles.toolIconContainer}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    >
                      <MaterialCommunityIcons 
                        name="star" 
                        size={24} 
                        color={COLORS.white} 
                      />
                    </LinearGradient>
                    <Text style={[
                      styles.toolText,
                      activeTool === 'ratings' && styles.activeToolText
                    ]}>Ratings</Text>
                  </TouchableOpacity>
                  
                  {activeTool === 'ratings' && <RatingsContent />}
                </View>
                
                <View style={styles.toolRow}>
                  <TouchableOpacity 
                    style={[
                      styles.toolButton,
                      activeTool === 'earnings' && styles.activeToolButton
                    ]} 
                    onPress={() => handleToolPress('earnings')}
                  >
                    <LinearGradient
                      colors={activeTool === 'earnings' ? 
                        [COLORS.primary, COLORS.darkTeal] : 
                        [COLORS.secondary, COLORS.darkTeal]}
                      style={styles.toolIconContainer}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    >
                      <MaterialCommunityIcons 
                        name="cash" 
                        size={24} 
                        color={COLORS.white} 
                      />
                    </LinearGradient>
                    <Text style={[
                      styles.toolText,
                      activeTool === 'earnings' && styles.activeToolText
                    ]}>Earnings</Text>
                  </TouchableOpacity>
                  
                  {activeTool === 'earnings' && <EarningsContent />}
                </View>
              </View>
            </LinearGradient>
            
            <LinearGradient
              colors={[COLORS.foam, COLORS.white]}
              style={styles.section}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Account Management</Text>
              </View>
              
              <TouchableOpacity 
                style={styles.deactivateButton}
                onPress={handleDeactivateService}
              >
                <LinearGradient
                  colors={[COLORS.accent, '#FF8E8E']}
                  style={styles.deactivateButtonGradient}
                >
                  <MaterialCommunityIcons 
                    name="alert-circle" 
                    size={24} 
                    color={COLORS.white} 
                    style={styles.deactivateIcon}
                  />
                  <Text style={styles.deactivateText}>Deactivate Service Center</Text>
                </LinearGradient>
              </TouchableOpacity>
            </LinearGradient>
            
            <AccountSection />
          </>
        )}
      </View>
    );
  };

  const UserDashboard = () => {
    return (
      <Animated.View style={{ opacity: fadeAnim }}>
        <LinearGradient
          colors={[COLORS.white, COLORS.darkTeal]}
          style={styles.welcomeCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.welcomeTitle}>Welcome {profileData.name.split(' ')[0]}</Text>
          <Text style={styles.welcomeSubtitle}>Manage your account and preferences</Text>
        </LinearGradient>

        <LinearGradient
          colors={[COLORS.foam, COLORS.white]}
          style={styles.section}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Account Details</Text>
            <TouchableOpacity 
              style={styles.editButton}
              onPress={() => setEditing(true)}
            >
              <Ionicons name="create" size={20} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
          
          <InfoRow 
            icon="account" 
            label="Name" 
            value={profileData.name}
            editable={editing}
            onChange={text => setProfileData(prev => ({ ...prev, name: text }))}
          />
          <InfoRow 
            icon="email" 
            label="Email" 
            value={profileData.email}
            editable={editing}
            onChange={text => setProfileData(prev => ({ ...prev, email: text }))}
          />
          <InfoRow 
            icon="phone" 
            label="Phone" 
            value={profileData.phone}
            editable={editing}
            onChange={text => setProfileData(prev => ({ ...prev, phone: text }))}
          />
          
          {editing && (
            <TouchableOpacity 
              style={styles.saveButton}
              onPress={handleSaveProfile}
            >
              <Text style={styles.saveButtonText}>Save Changes</Text>
            </TouchableOpacity>
          )}
        </LinearGradient>
        
        {!user?.isProvider && (
          <TouchableOpacity 
            style={styles.providerCta}
            onPress={() => navigation.navigate('ProviderRegistration')}
          >
            <LinearGradient 
              colors={[COLORS.darkTeal, COLORS.primary]}
              style={styles.providerCtaGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.providerCtaIcon}>
                <MaterialCommunityIcons name="account-tie" size={28} color={COLORS.white} />
              </View>
              <View style={styles.providerCtaText}>
                <Text style={styles.providerCtaTitle}>Become a Service Provider</Text>
                <Text style={styles.providerCtaSubtitle}>Start your professional journey today</Text>
              </View>
              <Ionicons name="arrow-forward" size={24} color={COLORS.white} />
            </LinearGradient>
          </TouchableOpacity>
        )}
        
        <AccountSection />
      </Animated.View>
    );
  };

  if (!isAuthenticated) {
    return (
      <LinearGradient 
        colors={[COLORS.primary, COLORS.secondary]} 
        style={styles.authContainer}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.authContent}>
          <View style={styles.authLogo}>
            <Ionicons name="water" size={60} color={COLORS.white} />
          </View>
          <View style={styles.authTextContainer}>
            <Text style={styles.authTitle}>Welcome to AquaShine</Text>
            <Text style={styles.authSubtitle}>Sign in to access your profile</Text>
          </View>
          
          <View style={styles.authButtons}>
            <TouchableOpacity 
              style={styles.authButton}
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={styles.authButtonText}>Sign In</Text>
              <Ionicons name="log-in" size={20} color={COLORS.white} />
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.authButton, styles.signupButton]}
              onPress={() => navigation.navigate('Signup')}
            >
              <Text style={styles.authButtonText}>Create Account</Text>
              <MaterialCommunityIcons name="account-plus" size={20} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
    );
  }

  return (
    <View style={styles.container}>
      {successMessage ? (
        <Animated.View style={[styles.successBanner, { opacity: fadeAnim }]}>
          <MaterialCommunityIcons name="check-circle" size={20} color={COLORS.white} />
          <Text style={styles.successText}>{successMessage}</Text>
        </Animated.View>
      ) : null}
      
      <LinearGradient 
        colors={[COLORS.primary, COLORS.secondary]} 
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={{ width: 24 }} />
        <Text style={styles.headerTitle}>My Profile</Text>
        <TouchableOpacity onPress={logout}>
          <Ionicons name="log-out-outline" size={24} color={COLORS.white} />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView 
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.profileSection, { opacity: fadeAnim }]}>
          <TouchableOpacity onPress={handleAvatarUpload}>
            <View style={styles.avatarContainer}>
              <LinearGradient
                colors={[COLORS.secondary, COLORS.darkTeal]}
                style={styles.avatarBackground}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Image 
                  source={
                    profileData.avatar ? 
                    { uri: profileData.avatar } : 
                    require('../assets/profile-pic.png')
                  }
                  style={styles.avatar}
                  resizeMode="cover"
                />
              </LinearGradient>
              <View style={styles.cameraBadge}>
                <Ionicons name="camera" size={16} color={COLORS.white} />
              </View>
            </View>
          </TouchableOpacity>

          <Text style={styles.userName}>{profileData.name}</Text>
          
          {user?.isProvider && (
            <View style={styles.providerBadge}>
              <MaterialCommunityIcons name="check-decagram" size={16} color={COLORS.white} />
              <Text style={styles.providerText}>Verified Professional</Text>
            </View>
          )}
        </Animated.View>

        {user?.isProvider ? <ProviderDashboard /> : <UserDashboard />}
      </ScrollView>
    </View>
  );
};

const InfoRow = ({ icon, label, value, editable, onChange }) => (
  <View style={styles.infoRow}>
    <LinearGradient
      colors={[COLORS.secondary, COLORS.darkTeal]}
      style={styles.infoIconContainer}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <MaterialCommunityIcons name={icon} size={20} color={COLORS.white} />
    </LinearGradient>
    <View style={styles.infoContent}>
      <Text style={styles.infoLabel}>{label}</Text>
      {editable ? (
        <TextInput
          style={styles.infoValueEditable}
          value={value}
          onChangeText={onChange}
          placeholder={`Enter ${label.toLowerCase()}`}
          placeholderTextColor="#888"
        />
      ) : (
        <Text style={styles.infoValue} numberOfLines={1} ellipsizeMode="tail">
          {value || 'Not provided'}
        </Text>
      )}
    </View>
  </View>
);

const BusinessInfoRow = ({ icon, label, value, locked }) => (
  <View style={styles.infoRow}>
    <LinearGradient
      colors={[COLORS.secondary, COLORS.darkTeal]}
      style={styles.infoIconContainer}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <MaterialCommunityIcons name={icon} size={20} color={COLORS.white} />
    </LinearGradient>
    <View style={styles.infoContent}>
      <Text style={styles.infoLabel}>{label}</Text>
      <View style={styles.businessValueContainer}>
        <Text style={styles.infoValue} numberOfLines={2} ellipsizeMode="tail">
          {value || 'Not provided'}
        </Text>
        {locked && (
          <MaterialCommunityIcons 
            name="lock" 
            size={16} 
            color={COLORS.gray} 
            style={styles.lockIcon}
          />
        )}
      </View>
    </View>
  </View>
);

const MenuButton = ({ icon, label, onPress, color = COLORS.secondary }) => (
  <TouchableOpacity style={styles.menuButton} onPress={onPress}>
    <LinearGradient
      colors={[color, `${color}BB`]}
      style={styles.menuIcon}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <MaterialCommunityIcons name={icon} size={18} color={COLORS.white} />
    </LinearGradient>
    <Text style={styles.menuText}>{label}</Text>
    <Ionicons name="chevron-forward" size={18} color={COLORS.gray} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.foam,
  },
  authContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  header: {
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 45,
    paddingBottom: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 10,
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: 20,
    marginTop: -10,
  },
  avatarContainer: {
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 10,
  },
  avatarBackground: {
    width: 130,
    height: 130,
    borderRadius: 65,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: COLORS.white,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: COLORS.darkTeal,
    padding: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  userName: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.primary,
    marginTop: 15,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.1)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  providerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondary,
    paddingVertical: 6,
    paddingHorizontal: 15,
    borderRadius: 20,
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  providerText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
  section: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 5,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(10, 46, 54, 0.1)',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    flex: 1,
  },
  editButton: {
    padding: 5,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(10, 46, 54, 0.1)',
  },
  infoIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContent: {
    marginLeft: 15,
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: COLORS.gray,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  infoValue: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: '500',
  },
  infoValueEditable: {
    fontSize: 16,
    color: COLORS.primary,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.secondary,
    paddingVertical: 3,
    fontWeight: '500',
  },
  businessValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lockIcon: {
    marginLeft: 8,
  },
  menuButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(10, 46, 54, 0.1)',
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuText: {
    fontSize: 16,
    color: COLORS.primary,
    marginLeft: 15,
    flex: 1,
    fontWeight: '500',
  },
  providerCta: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 5,
  },
  providerCtaGradient: {
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
  },
  providerCtaIcon: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 12,
    borderRadius: 15,
  },
  providerCtaText: {
    flex: 1,
    marginLeft: 15,
  },
  providerCtaTitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
  providerCtaSubtitle: {
    color: COLORS.white,
    fontSize: 13,
    opacity: 0.9,
    marginTop: 3,
  },
  logoutButtonContainer: {
    borderRadius: 15,
    overflow: 'hidden',
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  logoutButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
  },
  logoutText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
    marginRight: 10,
  },
  authContent: {
    flex: 1,
    justifyContent: 'center',
    padding: 30,
  },
  authLogo: {
    alignItems: 'center',
    marginBottom: 30,
  },
  authTextContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  authTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 10,
    textAlign: 'center',
  },
  authSubtitle: {
    color: COLORS.white,
    opacity: 0.9,
    fontSize: 16,
    textAlign: 'center',
    maxWidth: '80%',
  },
  authButtons: {
    width: '100%',
  },
  authButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.secondary,
    width: '100%',
    padding: 18,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  signupButton: {
    backgroundColor: COLORS.darkTeal,
  },
  authButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
    marginRight: 10,
  },
  // Provider Dashboard Styles
  providerHeader: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 10,
  },
  providerHeaderContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  providerHeaderText: {
    flex: 1,
  },
  providerHeaderTitle: {
    color: COLORS.lightGray,
    fontSize: 14,
    fontWeight: '600',
  },
  providerHeaderSubtitle: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: '800',
    marginTop: 5,
  },
  editBusinessButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 8,
    borderRadius: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    width: width * 0.28,
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primary,
    marginVertical: 5,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.gray,
    fontWeight: '600',
    textAlign: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.foam,
    borderRadius: 15,
    padding: 5,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  tabButton: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  tabText: {
    fontWeight: '700',
    color: COLORS.gray,
  },
  activeTabText: {
    color: COLORS.primary,
  },
  servicesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
  },
  servicePill: {
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 15,
    marginRight: 10,
    marginBottom: 10,
  },
  serviceText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 14,
  },
  noServicesText: {
    color: COLORS.gray,
    fontStyle: 'italic',
    marginVertical: 5,
  },
  saveButton: {
    backgroundColor: COLORS.secondary,
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  saveButtonText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 16,
  },
  successBanner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: '#4CAF50',
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  successText: {
    color: COLORS.white,
    marginLeft: 10,
    fontWeight: '600',
  },
  welcomeCard: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    padding: 20,
  },
  welcomeTitle:{
  fontSize:18,
  fontWeight:'800'

  },
  toolsContainer: {
    flexDirection: 'column',
  },
  toolRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  toolButton: {
    width: width * 0.35,
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 5,
    borderRadius: 15,
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
    zIndex: 2,
  },
  activeToolButton: {
    backgroundColor: COLORS.foam,
    borderWidth: 2,
    borderColor: COLORS.secondary,
    transform: [{ scale: 1.03 }],
    zIndex: 3,
  },
  toolIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  toolText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
    textAlign: 'center',
  },
  activeToolText: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  deactivateButton: {
    borderRadius: 15,
    overflow: 'hidden',
    marginTop: 10,
  },
  deactivateButtonGradient: {
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
  },
  deactivateIcon: {
    marginRight: 10,
  },
  deactivateText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 16,
  },
  // Tool details styles
  toolDetails: {
    flex: 1,
    marginLeft: 15,
    padding: 10,
  },
  toolDetailTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 8,
  },
  toolDetailText: {
    color: COLORS.darkTeal,
    fontSize: 14,
    marginBottom: 5,
  },
  // Chart styles
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 80,
    marginVertical: 10,
    paddingHorizontal: 5,
  },
  chartBarContainer: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '100%',
  },
  chartBar: {
    width: 12,
    borderRadius: 6,
    marginHorizontal: 4,
  },
  chartLabel: {
    marginTop: 5,
    fontSize: 12,
    color: COLORS.darkTeal,
    fontWeight: '600',
  },
});

export default ProfileScreen;