import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  Animated, 
  Dimensions,
  FlatList,
  Modal,
  TextInput,
  Alert
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import * as Location from 'expo-location';

const { width: screenWidth } = Dimensions.get('window');

const COLORS = {
  primary: '#0A2E36',
  secondary: '#25CED1',
  accent: '#FF6B6B',
  white: '#FFFFFF',
  foam: '#F4FAFF',
  darkTeal: '#0F4C5C',
  lightGreen: '#7CFFCB',
  gold: '#FFD166',
};

const services = [
  { 
    id: 1, 
    name: 'Exterior Wash', 
    icon: 'car-wash', 
    price: '$25', 
    duration: '30 mins', 
    description: 'Complete exterior wash and wax',
    isPopular: true,
    features: ['Foam Wash', 'Wax Polish', 'Tire Shine']
  },
  { 
    id: 2, 
    name: 'Interior Clean', 
    icon: 'vacuum', 
    price: '$35', 
    duration: '45 mins',
    description: 'Deep interior cleaning and vacuuming',
    isPopular: true,
    features: ['Vacuuming', 'Dashboard Polish', 'Glass Clean']
  },
  { 
    id: 3, 
    name: 'Full Package', 
    icon: 'spray', 
    price: '$55', 
    duration: '1.5 hrs',
    description: 'Complete interior and exterior package',
    isPopular: true,
    features: ['Full Service', 'Premium Polish', 'Interior Scent']
  },
  { 
    id: 4, 
    name: 'Premium Detailing', 
    icon: 'star-circle', 
    price: '$85', 
    duration: '2 hrs',
    description: 'Premium ceramic coating and detailing',
    isPopular: true,
    features: ['Ceramic Coating', 'Leather Care', 'Paint Protection']
  },
];

const banners = [
  {
    id: 1,
    title: 'Weekend Special',
    subtitle: 'Get 20% off on all services',
    description: 'Enjoy 20% discount on all car wash services every weekend. Perfect for keeping your car sparkling clean!',
    terms: 'Valid every Saturday and Sunday. Cannot be combined with other offers.',
    discount: '20%',
    color: ['#FF6B6B', '#FF8E8E'],
    icon: '🎉'
  },
  {
    id: 2,
    title: 'New User Offer',
    subtitle: 'First wash free with premium package',
    description: 'New to our service? Get your first premium car wash absolutely FREE! Experience our premium quality.',
    terms: 'For first-time users only. Premium package includes interior + exterior cleaning.',
    discount: '100%',
    color: ['#25CED1', '#0A2E36'],
    icon: '👋'
  },
  {
    id: 3,
    title: 'Refer & Earn',
    subtitle: 'Get $10 credit for every referral',
    description: 'Refer your friends and family and earn $10 credit for each successful referral. Share the clean!',
    terms: 'Credit applies after referred user completes their first service.',
    discount: '$10',
    color: ['#FFD166', '#FFA726'],
    icon: '💰'
  }
];

const HomeScreen = ({ navigation }) => {
  const [locationString, setLocationString] = useState('Fetching location...');
  const [notificationCount, setNotificationCount] = useState(3);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [greeting, setGreeting] = useState('');
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showChatbot, setShowChatbot] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { id: 1, text: "Hi! I'm your car wash assistant. How can I help you today?", isBot: true }
  ]);
  const [showClaimPopup, setShowClaimPopup] = useState(false);
  const [claimMessage, setClaimMessage] = useState('');

  const animatedValues = services.map(() => new Animated.Value(0));
  const bannerScrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef(null);
  const bannerIntervalRef = useRef(null);
  const offerModalAnimation = useRef(new Animated.Value(0)).current;
  const chatbotAnimation = useRef(new Animated.Value(0)).current;
  const claimPopupAnimation = useRef(new Animated.Value(0)).current;

  // Set greeting based on time
  useEffect(() => {
    const updateGreeting = () => {
      const hour = new Date().getHours();
      if (hour < 12) setGreeting('Good Morning');
      else if (hour < 18) setGreeting('Good Afternoon');
      else setGreeting('Good Evening');
    };

    updateGreeting();
    const interval = setInterval(updateGreeting, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      try {
        let location = await Location.getCurrentPositionAsync({});
        const address = await Location.reverseGeocodeAsync(location.coords);
        setLocationString(`${address[0]?.name}, ${address[0]?.city}` || 'Location available');
      } catch (error) {
        setLocationString('Location unavailable');
      }
    })();
  }, []);

  useEffect(() => {
    const animations = animatedValues.map((anim, index) => 
      Animated.spring(anim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
        delay: index * 200
      })
    );

    Animated.stagger(100, animations).start();
  }, []);

  // Auto-scroll banners
  useEffect(() => {
    startBannerAutoScroll();
    return () => {
      if (bannerIntervalRef.current) {
        clearInterval(bannerIntervalRef.current);
      }
    };
  }, []);

  const startBannerAutoScroll = () => {
    bannerIntervalRef.current = setInterval(() => {
      setCurrentBannerIndex(prevIndex => {
        const nextIndex = (prevIndex + 1) % banners.length;
        flatListRef.current?.scrollToIndex({
          index: nextIndex,
          animated: true,
        });
        return nextIndex;
      });
    }, 5000);
  };

  const handleBannerScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: bannerScrollX } } }],
    { useNativeDriver: false }
  );

  const handleBannerScrollEnd = (event) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffset / screenWidth);
    setCurrentBannerIndex(index);
  };

  const handleServicePress = (service) => {
    navigation.navigate('ServiceCenters', {
      service: {
        id: service.id,
        name: service.name,
        price: service.price,
        duration: service.duration,
        description: service.description,
        features: service.features,
        urgent: false
      }
    });
  };

  const handleNotificationPress = () => {
    navigation.navigate('Notifications');
  };

  const handleOfferPress = (offer) => {
    setSelectedOffer(offer);
    setShowOfferModal(true);
    Animated.timing(offerModalAnimation, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const closeOfferModal = () => {
    Animated.timing(offerModalAnimation, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setShowOfferModal(false);
      setSelectedOffer(null);
    });
  };

  const showClaimSuccess = (message) => {
    setClaimMessage(message);
    setShowClaimPopup(true);
    Animated.timing(claimPopupAnimation, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();

    setTimeout(() => {
      Animated.timing(claimPopupAnimation, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start(() => {
        setShowClaimPopup(false);
      });
    }, 3000);
  };

  const claimOffer = () => {
    const message = `🎉 ${selectedOffer.discount} discount applied! This offer will be automatically applied during booking.`;
    showClaimSuccess(message);
    closeOfferModal();
  };

  const handleBookNow = () => {
    // Redirect to exterior wash service
    handleServicePress(services[0]);
  };

  const handleSchedule = () => {
    setShowCalendar(true);
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date);
  };

  const handleNotifyMe = () => {
    setShowCalendar(false);
    const message = `📅 Reminder set for ${selectedDate.toDateString()}. We'll notify you before your appointment!`;
    showClaimSuccess(message);
  };

  const handleHistory = () => {
    navigation.navigate('History');
  };

  const toggleChatbot = () => {
    if (showChatbot) {
      Animated.timing(chatbotAnimation, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => setShowChatbot(false));
    } else {
      setShowChatbot(true);
      Animated.timing(chatbotAnimation, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  };

  const sendMessage = () => {
    if (chatMessage.trim()) {
      const newMessage = { id: chatMessages.length + 1, text: chatMessage, isBot: false };
      setChatMessages([...chatMessages, newMessage]);
      setChatMessage('');
      
      setTimeout(() => {
        const botResponse = { 
          id: chatMessages.length + 2, 
          text: "Thanks for your message! I can help you with booking, service details, or any questions about our car wash services.", 
          isBot: true 
        };
        setChatMessages(prev => [...prev, botResponse]);
      }, 1000);
    }
  };

  // Calendar functions
  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year, month) => {
    return new Date(year, month, 1).getDay();
  };

  const generateCalendar = () => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    
    const days = [];
    
    // Add empty days for the first week
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  const isToday = (date) => {
    if (!date) return false;
    const today = new Date();
    return date.getDate() === today.getDate() && 
           date.getMonth() === today.getMonth() && 
           date.getFullYear() === today.getFullYear();
  };

  const isSelected = (date) => {
    if (!date) return false;
    return date.getDate() === selectedDate.getDate() && 
           date.getMonth() === selectedDate.getMonth() && 
           date.getFullYear() === selectedDate.getFullYear();
  };

  const renderBannerItem = ({ item, index }) => {
    const inputRange = [
      (index - 1) * screenWidth,
      index * screenWidth,
      (index + 1) * screenWidth,
    ];

    const scale = bannerScrollX.interpolate({
      inputRange,
      outputRange: [0.9, 1, 0.9],
      extrapolate: 'clamp',
    });

    const opacity = bannerScrollX.interpolate({
      inputRange,
      outputRange: [0.7, 1, 0.7],
      extrapolate: 'clamp',
    });

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => handleOfferPress(item)}
      >
        <Animated.View
          style={[
            styles.bannerItem,
            {
              transform: [{ scale }],
              opacity,
            },
          ]}
        >
          <LinearGradient
            colors={item.color}
            style={styles.bannerGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.bannerContent}>
              <View style={styles.bannerTextContainer}>
                <Text style={styles.bannerIcon}>{item.icon}</Text>
                <Text style={styles.bannerTitle}>{item.title}</Text>
                <Text style={styles.bannerSubtitle}>{item.subtitle}</Text>
                <TouchableOpacity 
                  style={styles.bannerButton}
                  onPress={() => handleOfferPress(item)}
                >
                  <Text style={styles.bannerButtonText}>View Offer</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.bannerImageContainer}>
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>{item.discount}</Text>
                  <Text style={styles.offText}>OFF</Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>
      </TouchableOpacity>
    );
  };

  const renderServiceCard = (service, index) => {
    const scale = animatedValues[index].interpolate({
      inputRange: [0, 1],
      outputRange: [0.8, 1]
    });

    const rotateY = animatedValues[index].interpolate({
      inputRange: [0, 1],
      outputRange: ['-15deg', '0deg']
    });

    return (
      <Animated.View
        key={service.id}
        style={[
          styles.serviceCard,
          { 
            transform: [{ scale }, { rotateY }],
          }
        ]}
      >
        <LinearGradient
          colors={service.isPopular ? ['#25CED1', '#0A2E36'] : ['#FFFFFF', '#F8F9FA']}
          style={styles.serviceGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {service.isPopular && (
            <View style={styles.popularBadge}>
              <Ionicons name="flash" size={12} color={COLORS.white} />
              <Text style={styles.badgeText}>Popular</Text>
            </View>
          )}
          
          <View style={styles.serviceIconContainer}>
            <MaterialCommunityIcons 
              name={service.icon} 
              size={36} 
              color={service.isPopular ? COLORS.white : COLORS.darkTeal} 
            />
          </View>
          
          <Text style={[
            styles.serviceName,
            service.isPopular && styles.serviceNamePremium
          ]}>
            {service.name}
          </Text>
          
          <View style={styles.priceContainer}>
            <Text style={[
              styles.servicePrice,
              service.isPopular && styles.servicePricePremium
            ]}>
              {service.price}
            </Text>
            <Text style={[
              styles.durationText,
              service.isPopular && styles.durationTextPremium
            ]}>
              {service.duration}
            </Text>
          </View>

          <View style={styles.featuresContainer}>
            {service.features.slice(0, 2).map((feature, idx) => (
              <View key={idx} style={styles.featureTag}>
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity
            style={[
              styles.bookButton,
              service.isPopular && styles.bookButtonPremium
            ]}
            onPress={() => handleServicePress(service)}
          >
            <Text style={[
              styles.bookButtonText,
              service.isPopular && styles.bookButtonTextPremium
            ]}>
              Book Now
            </Text>
            <Ionicons 
              name="arrow-forward" 
              size={16} 
              color={service.isPopular ? COLORS.darkTeal : COLORS.white} 
            />
          </TouchableOpacity>
        </LinearGradient>
      </Animated.View>
    );
  };

  const renderBannerIndicator = () => {
    return (
      <View style={styles.indicatorContainer}>
        {banners.map((_, index) => {
          const inputRange = [
            (index - 1) * screenWidth,
            index * screenWidth,
            (index + 1) * screenWidth,
          ];

          const dotWidth = bannerScrollX.interpolate({
            inputRange,
            outputRange: [8, 20, 8],
            extrapolate: 'clamp',
          });

          const dotOpacity = bannerScrollX.interpolate({
            inputRange,
            outputRange: [0.4, 1, 0.4],
            extrapolate: 'clamp',
          });

          return (
            <Animated.View
              key={index}
              style={[
                styles.indicatorDot,
                {
                  width: dotWidth,
                  opacity: dotOpacity,
                },
              ]}
            />
          );
        })}
      </View>
    );
  };

  const renderCalendar = () => {
    const calendarDays = generateCalendar();
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    
    const currentMonth = monthNames[selectedDate.getMonth()];
    const currentYear = selectedDate.getFullYear();

    return (
      <View style={styles.calendarContainer}>
        <View style={styles.calendarHeader}>
          <Text style={styles.calendarTitle}>{currentMonth} {currentYear}</Text>
        </View>
        
        <View style={styles.daysHeader}>
          {dayNames.map(day => (
            <Text key={day} style={styles.dayHeaderText}>{day}</Text>
          ))}
        </View>
        
        <View style={styles.calendarGrid}>
          {calendarDays.map((date, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.calendarDay,
                isToday(date) && styles.todayDay,
                isSelected(date) && styles.selectedDay
              ]}
              onPress={() => date && handleDateSelect(date)}
              disabled={!date}
            >
              {date && (
                <Text style={[
                  styles.calendarDayText,
                  isToday(date) && styles.todayDayText,
                  isSelected(date) && styles.selectedDayText
                ]}>
                  {date.getDate()}
                </Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const offerModalTranslateY = offerModalAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [500, 0]
  });

  const chatbotTranslateY = chatbotAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [400, 0]
  });

  const claimPopupTranslateY = claimPopupAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [-100, 0]
  });

  return (
    <View style={styles.container}>
      {/* Claim Success Popup */}
      {showClaimPopup && (
        <Animated.View 
          style={[
            styles.claimPopup,
            { transform: [{ translateY: claimPopupTranslateY }] }
          ]}
        >
          <LinearGradient colors={[COLORS.darkTeal, COLORS.primary]} style={styles.claimPopupGradient}>
            <Ionicons name="checkmark-circle" size={24} color={COLORS.white} />
            <Text style={styles.claimPopupText}>{claimMessage}</Text>
          </LinearGradient>
        </Animated.View>
      )}

      {/* Header */}
      <LinearGradient colors={['#0A2E36', '#25CED1']} style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.userInfo}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>P</Text>
            </View>
            <View>
              <Text style={styles.greeting}>{greeting} 👋</Text>
              <Text style={styles.userName}>Parwez</Text>
              <View style={styles.locationContainer}>
                <Ionicons name="location" size={14} color="white" />
                <Text style={styles.locationText}>{locationString}</Text>
              </View>
            </View>
          </View>
          <TouchableOpacity 
            style={styles.notificationBtn}
            onPress={handleNotificationPress}
          >
            <Ionicons name="notifications" size={24} color="white" />
            {notificationCount > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>
                  {notificationCount > 9 ? '9+' : notificationCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView 
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Auto-scrolling Banners */}
        <View style={styles.bannerSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Special Offers</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.bannerWrapper}>
            <FlatList
              ref={flatListRef}
              data={banners}
              renderItem={renderBannerItem}
              keyExtractor={(item) => item.id.toString()}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={handleBannerScroll}
              onMomentumScrollEnd={handleBannerScrollEnd}
              scrollEventThrottle={16}
            />
            {renderBannerIndicator()}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity style={styles.actionCard} onPress={handleBookNow}>
              <LinearGradient colors={['#25CED1', '#0A2E36']} style={styles.actionGradient}>
                <FontAwesome5 name="car" size={24} color={COLORS.white} />
                <Text style={styles.actionText}>Book Now</Text>
              </LinearGradient>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionCard} onPress={handleSchedule}>
              <LinearGradient colors={['#FF6B6B', '#FF8E8E']} style={styles.actionGradient}>
                <Ionicons name="calendar" size={24} color={COLORS.white} />
                <Text style={styles.actionText}>Schedule</Text>
              </LinearGradient>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionCard} onPress={handleHistory}>
              <LinearGradient colors={['#FFD166', '#FFA726']} style={styles.actionGradient}>
                <MaterialCommunityIcons name="history" size={24} color={COLORS.white} />
                <Text style={styles.actionText}>History</Text>
              </LinearGradient>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionCard} onPress={toggleChatbot}>
              <LinearGradient colors={['#7CFFCB', '#25CED1']} style={styles.actionGradient}>
                <Ionicons name="chatbubble" size={24} color={COLORS.white} />
                <Text style={styles.actionText}>Help Center</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        {/* Popular Services */}
        <View style={styles.servicesSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Our Services</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.servicesGrid}>
            {services.map((service, index) => renderServiceCard(service, index))}
          </View>
        </View>

        {/* Stats Section */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>500+</Text>
            <Text style={styles.statLabel}>Happy Customers</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>4.8</Text>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>24/7</Text>
            <Text style={styles.statLabel}>Support</Text>
          </View>
        </View>

        {/* Emergency Service */}
        <View style={styles.emergencyCard}>
          <LinearGradient colors={['#FF6B6B', '#FF8E8E']} style={styles.emergencyGradient}>
            <View style={styles.emergencyContent}>
              <View>
                <Text style={styles.emergencyTitle}>🚨 Emergency Service</Text>
                <Text style={styles.emergencySubtitle}>Available 24/7 for urgent needs</Text>
                <TouchableOpacity 
                  style={styles.emergencyBtn}
                  onPress={() => handleServicePress({
                    id: 99,
                    name: 'Emergency Service',
                    price: 'Urgent Fee Applied',
                    duration: 'Immediate',
                    description: '24/7 emergency services',
                    features: ['Immediate Response', 'Priority Service', 'Emergency Support']
                  })}
                >
                  <Text style={styles.emergencyBtnText}>Request Now</Text>
                  <Ionicons name="arrow-forward" size={16} color={COLORS.white} />
                </TouchableOpacity>
              </View>
              <Ionicons name="alert-circle" size={48} color={COLORS.white} />
            </View>
          </LinearGradient>
        </View>
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => handleServicePress({
          id: 0,
          name: 'Quick Service',
          price: 'Varies',
          duration: '30-60 mins',
          description: 'Custom service package',
          features: ['Custom Service', 'Flexible Timing', 'Multiple Options']
        })}
      >
        <LinearGradient colors={['#25CED1', '#0A2E36']} style={styles.fabGradient}>
          <Ionicons name="add" size={28} color="white" />
        </LinearGradient>
      </TouchableOpacity>

      {/* Offer Detail Modal */}
      <Modal
        visible={showOfferModal}
        transparent={true}
        animationType="none"
        onRequestClose={closeOfferModal}
      >
        <View style={styles.modalOverlay}>
          <Animated.View 
            style={[
              styles.offerModal,
              { transform: [{ translateY: offerModalTranslateY }] }
            ]}
          >
            {selectedOffer && (
              <>
                <LinearGradient
                  colors={selectedOffer.color}
                  style={styles.offerModalHeader}
                >
                  <TouchableOpacity style={styles.closeButton} onPress={closeOfferModal}>
                    <Ionicons name="close" size={24} color={COLORS.white} />
                  </TouchableOpacity>
                  <Text style={styles.offerModalIcon}>{selectedOffer.icon}</Text>
                  <Text style={styles.offerModalTitle}>{selectedOffer.title}</Text>
                  <Text style={styles.offerModalSubtitle}>{selectedOffer.subtitle}</Text>
                  <View style={styles.offerDiscountBadge}>
                    <Text style={styles.offerDiscountText}>{selectedOffer.discount}</Text>
                  </View>
                </LinearGradient>
                
                <View style={styles.offerModalContent}>
                  <Text style={styles.offerDescription}>{selectedOffer.description}</Text>
                  
                  <View style={styles.termsContainer}>
                    <Text style={styles.termsTitle}>Terms & Conditions:</Text>
                    <Text style={styles.termsText}>{selectedOffer.terms}</Text>
                  </View>
                  
                  <TouchableOpacity style={styles.claimButton} onPress={claimOffer}>
                    <Text style={styles.claimButtonText}>Claim This Offer</Text>
                    <Ionicons name="star" size={20} color={COLORS.white} />
                  </TouchableOpacity>
                  
                  <Text style={styles.claimNote}>
                    This offer will be automatically applied when you book any service
                  </Text>
                </View>
              </>
            )}
          </Animated.View>
        </View>
      </Modal>

      {/* Calendar Modal */}
      <Modal
        visible={showCalendar}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCalendar(false)}
      >
        <View style={styles.calendarModalOverlay}>
          <View style={styles.calendarModal}>
            <View style={styles.calendarModalHeader}>
              <Text style={styles.calendarModalTitle}>Schedule Your Service</Text>
              <TouchableOpacity onPress={() => setShowCalendar(false)}>
                <Ionicons name="close" size={24} color={COLORS.primary} />
              </TouchableOpacity>
            </View>
            
            {renderCalendar()}
            
            <View style={styles.calendarFooter}>
              <Text style={styles.selectedDateText}>
                Selected: {selectedDate.toDateString()}
              </Text>
              <TouchableOpacity style={styles.notifyButton} onPress={handleNotifyMe}>
                <Text style={styles.notifyButtonText}>Notify Me</Text>
                <Ionicons name="notifications" size={20} color={COLORS.white} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Chatbot Modal */}
      <Modal
        visible={showChatbot}
        transparent={true}
        animationType="none"
        onRequestClose={toggleChatbot}
      >
        <View style={styles.chatbotOverlay}>
          <Animated.View 
            style={[
              styles.chatbotModal,
              { transform: [{ translateY: chatbotTranslateY }] }
            ]}
          >
            <View style={styles.chatbotHeader}>
              <View style={styles.chatbotTitle}>
                <Ionicons name="chatbubble" size={20} color={COLORS.primary} />
                <Text style={styles.chatbotHeaderText}>Car Wash Assistant</Text>
              </View>
              <TouchableOpacity onPress={toggleChatbot}>
                <Ionicons name="close" size={24} color={COLORS.primary} />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.chatMessages} showsVerticalScrollIndicator={false}>
              {chatMessages.map((message) => (
                <View 
                  key={message.id} 
                  style={[
                    styles.messageBubble,
                    message.isBot ? styles.botMessage : styles.userMessage
                  ]}
                >
                  <Text style={message.isBot ? styles.botMessageText : styles.userMessageText}>
                    {message.text}
                  </Text>
                </View>
              ))}
            </ScrollView>
            
            <View style={styles.chatInputContainer}>
              <TextInput
                style={styles.chatInput}
                placeholder="Type your message..."
                value={chatMessage}
                onChangeText={setChatMessage}
                multiline
              />
              <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
                <Ionicons name="send" size={20} color={COLORS.white} />
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.foam,
  },
  // Claim Popup Styles
  claimPopup: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    zIndex: 1000,
    borderRadius: 15,
    overflow: 'hidden',
    elevation: 10,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  claimPopupGradient: {
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  claimPopupText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 10,
    flex: 1,
    textAlign: 'center',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: 'bold',
  },
  greeting: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.9,
  },
  userName: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.white,
    marginTop: 2,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  locationText: {
    color: COLORS.white,
    fontSize: 12,
    marginLeft: 4,
    opacity: 0.9
  },
  notificationBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 12,
    borderRadius: 20,
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: COLORS.accent,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  notificationBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: 'bold',
  },
  contentContainer: {
    paddingBottom: 100,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.primary,
  },
  seeAllText: {
    fontSize: 14,
    color: COLORS.secondary,
    fontWeight: '600',
  },
  // Banner Styles
  bannerSection: {
    marginTop: 20,
    marginBottom: 10,
  },
  bannerWrapper: {
    height: 160,
  },
  bannerItem: {
    width: screenWidth - 40,
    marginHorizontal: 20,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  bannerGradient: {
    padding: 20,
    height: '100%',
  },
  bannerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flex: 1,
  },
  bannerTextContainer: {
    flex: 1,
  },
  bannerIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 4,
  },
  bannerSubtitle: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.9,
    marginBottom: 15,
  },
  bannerButton: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 15,
    alignSelf: 'flex-start',
  },
  bannerButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  bannerImageContainer: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  discountBadge: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    padding: 15,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    width: 80,
    height: 80,
  },
  discountText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  offText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  indicatorContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
  },
  indicatorDot: {
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.secondary,
    marginHorizontal: 4,
  },
  // Quick Actions
  quickActions: {
    marginVertical: 20,
    paddingHorizontal: 20,
  },
  actionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: (screenWidth - 60) / 4,
    borderRadius: 15,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  actionGradient: {
    padding: 15,
    alignItems: 'center',
    justifyContent: 'center',
    height: 80,
  },
  actionText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  // Services Section - Updated for larger cards
  servicesSection: {
    marginVertical: 10,
  },
  servicesGrid: {
    paddingHorizontal: 15,
  },
  serviceCard: {
    width: screenWidth - 30,
    marginBottom: 20,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    alignSelf: 'center',
  },
  serviceGradient: {
    padding: 25,
    minHeight: 240,
  },
  popularBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 15,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
    marginLeft: 4,
  },
  serviceIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  serviceName: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 10,
  },
  serviceNamePremium: {
    color: COLORS.white,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  servicePrice: {
    fontSize: 20,
    color: COLORS.darkTeal,
    fontWeight: '700',
  },
  servicePricePremium: {
    color: COLORS.white,
  },
  durationText: {
    fontSize: 14,
    color: COLORS.darkTeal,
    fontWeight: '500',
  },
  durationTextPremium: {
    color: COLORS.white,
    opacity: 0.9,
  },
  featuresContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 15,
  },
  featureTag: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  featureText: {
    fontSize: 12,
    color: COLORS.white,
    fontWeight: '500',
  },
  bookButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.darkTeal,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookButtonPremium: {
    backgroundColor: COLORS.white,
  },
  bookButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  bookButtonTextPremium: {
    color: COLORS.darkTeal,
  },
  // Stats Section
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    marginHorizontal: 20,
    borderRadius: 15,
    padding: 20,
    elevation: 4,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    marginBottom: 20,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.darkTeal,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: COLORS.foam,
    marginHorizontal: 10,
  },
  // Emergency Card
  emergencyCard: {
    marginHorizontal: 20,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    marginBottom: 30,
  },
  emergencyGradient: {
    padding: 25,
  },
  emergencyContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  emergencyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 5,
  },
  emergencySubtitle: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.9,
    marginBottom: 15,
  },
  emergencyBtn: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  emergencyBtnText: {
    color: COLORS.white,
    fontWeight: '600',
    marginRight: 8,
  },
  // FAB
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    borderRadius: 30,
    elevation: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  fabGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  offerModal: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    maxHeight: '80%',
  },
  offerModalHeader: {
    padding: 25,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 20,
    right: 20,
    zIndex: 1,
  },
  offerModalIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  offerModalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 5,
    textAlign: 'center',
  },
  offerModalSubtitle: {
    fontSize: 16,
    color: COLORS.white,
    opacity: 0.9,
    textAlign: 'center',
    marginBottom: 15,
  },
  offerDiscountBadge: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  offerDiscountText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  offerModalContent: {
    padding: 25,
  },
  offerDescription: {
    fontSize: 16,
    color: COLORS.primary,
    lineHeight: 24,
    marginBottom: 20,
  },
  termsContainer: {
    backgroundColor: COLORS.foam,
    padding: 15,
    borderRadius: 12,
    marginBottom: 25,
  },
  termsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 8,
  },
  termsText: {
    fontSize: 12,
    color: COLORS.darkTeal,
    lineHeight: 18,
  },
  claimButton: {
    backgroundColor: COLORS.secondary,
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  claimButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    marginRight: 10,
  },
  claimNote: {
    fontSize: 12,
    color: COLORS.darkTeal,
    textAlign: 'center',
    opacity: 0.7,
  },
  // Calendar Styles
  calendarModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  calendarModal: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    width: screenWidth - 40,
    maxHeight: '80%',
    elevation: 10,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  calendarModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.foam,
  },
  calendarModalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.primary,
  },
  calendarContainer: {
    padding: 20,
  },
  calendarHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  calendarTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.primary,
  },
  daysHeader: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  dayHeaderText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.darkTeal,
    width: 40,
    textAlign: 'center',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  calendarDay: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 5,
    borderRadius: 20,
  },
  todayDay: {
    backgroundColor: COLORS.secondary,
  },
  selectedDay: {
    backgroundColor: COLORS.primary,
  },
  calendarDayText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
  },
  todayDayText: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
  selectedDayText: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
  calendarFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.foam,
    alignItems: 'center',
  },
  selectedDateText: {
    fontSize: 14,
    color: COLORS.darkTeal,
    marginBottom: 15,
    textAlign: 'center',
  },
  notifyButton: {
    backgroundColor: COLORS.secondary,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
  },
  notifyButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  // Chatbot Styles
  chatbotOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  chatbotModal: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    height: '70%',
  },
  chatbotHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.foam,
  },
  chatbotTitle: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chatbotHeaderText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.primary,
    marginLeft: 10,
  },
  chatMessages: {
    flex: 1,
    padding: 20,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 15,
    marginBottom: 10,
  },
  botMessage: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.foam,
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.secondary,
  },
  botMessageText: {
    color: COLORS.primary,
    fontSize: 14,
  },
  userMessageText: {
    color: COLORS.white,
    fontSize: 14,
  },
  chatInputContainer: {
    flexDirection: 'row',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: COLORS.foam,
    alignItems: 'center',
  },
  chatInput: {
    flex: 1,
    backgroundColor: COLORS.foam,
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: COLORS.secondary,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default HomeScreen;