import React, { useState, useEffect , useRef  } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';

const COLORS = {
  primary: '#0A2E36',
  secondary: '#25CED1',
  accent: '#FF6B6B',
  white: '#FFFFFF',
  foam: '#F4FAFF',
  darkTeal: '#0F4C5C',
};

const services = [
  { 
    id: 1, 
    name: 'Exterior Wash', 
    icon: 'car-wash', 
    price: '$25', 
    duration: '30 mins', 
    description: 'Complete exterior wash and wax',
    isPopular: true 
  },
  { 
    id: 2, 
    name: 'Interior Clean', 
    icon: 'vacuum', 
    price: '$35', 
    duration: '45 mins',
    description: 'Deep interior cleaning and vacuuming',
    isPopular: false 
  },
  { 
    id: 3, 
    name: 'Full Package', 
    icon: 'spray', 
    price: '$55', 
    duration: '1.5 hrs',
    description: 'Complete interior and exterior package',
    isPopular: true 
  },
];

const HomeScreen = ({ navigation }) => {
  const [locationString, setLocationString] = useState('Fetching location...');
  const animatedValues = services.map(() => new Animated.Value(0));
  const animationProgress = useRef(new Animated.Value(0)).current;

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
        friction: 5,
        useNativeDriver: true,
        delay: index * 150
      })
    );

    Animated.parallel(animations).start();
  }, []);
  const handleServicePress = (service) => {
    navigation.navigate('ServiceCenters', {
      service: {
        id: service.id,
        name: service.name,
        price: service.price,
        duration: service.duration,
        description: service.description,
        urgent: false
      }
    });
  };

  const renderServiceCard = (service, index) => {
    const scale = animatedValues[index].interpolate({
      inputRange: [0, 1],
      outputRange: [0.8, 1]
    });

    return (
      <Animated.View
        key={service.id}
        style={[styles.serviceCard, { transform: [{ scale }] }]}
      >
        {service.isPopular && (
          <View style={styles.popularBadge}>
            <Text style={styles.badgeText}>🔥 Popular</Text>
          </View>
        )}
        <MaterialCommunityIcons 
          name={service.icon} 
          size={42} 
          color={COLORS.secondary} 
        />
        <Text style={styles.serviceName}>{service.name}</Text>
        <Text style={styles.servicePrice}>{service.price}</Text>
        <Text style={styles.durationText}>{service.duration}</Text>
        <TouchableOpacity
          style={styles.bookButton}
          onPress={() => handleServicePress(service)}
        >
          <Text style={styles.bookButtonText}>Book Now</Text>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0A2E36', '#25CED1']} style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>Hi,</Text>
            <Text style={styles.userName}>Parwez</Text>
            <Text style={styles.locationText}>
              <Ionicons name="location" size={14} color="white" /> {locationString}
            </Text>
          </View>
          <TouchableOpacity style={styles.notificationBtn}>
            <Ionicons name="notifications" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.contentContainer}>
        <TouchableOpacity 
          style={styles.quickBookCard}
          onPress={() => handleServicePress({
            id: 0,
            name: 'Quick Wash',
            price: 'Starting at $20',
            duration: '30 mins',
            description: 'Express exterior wash'
          })}
        >
          <LinearGradient colors={[COLORS.secondary, COLORS.primary]} style={styles.gradientCard}>
            <View style={styles.quickBookContent}>
              <Text style={styles.quickBookTitle}>Need a Clean Car?</Text>
              <Text style={styles.quickBookSubtitle}>Book Now 👉</Text>
            </View>
            <Image 
              source={require('../assets/wash14.png')}
              style={styles.carWashImage}
            />
          </LinearGradient>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Popular Services</Text>
        <View style={styles.servicesGrid}>
          {services.map((service, index) => renderServiceCard(service, index))}
        </View>

        <View style={styles.emergencyCard}>
          <View style={styles.emergencyContent}>
            <Text style={styles.emergencyTitle}>Emergency Service</Text>
            <Text style={styles.emergencySubtitle}>24/7 Available</Text>
            <TouchableOpacity 
              style={styles.emergencyBtn}
              onPress={() => handleServicePress({
                id: 99,
                name: 'Emergency Service',
                price: 'Urgent Fee Applied',
                duration: 'Immediate',
                description: '24/7 emergency services'
              })}
            >
              <Text style={styles.emergencyBtnText}>Request Now</Text>
            </TouchableOpacity>
          </View>
          <Ionicons name="alert-circle" size={48} color={COLORS.accent} />
        </View>
      </ScrollView>

      <TouchableOpacity 
        style={styles.fab}
        onPress={() => handleServicePress({
          id: 0,
          name: 'Quick Service',
          price: 'Varies',
          duration: '30-60 mins',
          description: 'Custom service package'
        })}
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.foam,
  },
  header: {
    paddingTop: 50,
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
  greeting: {
    fontSize: 16,
    color: COLORS.white,
    opacity: 0.8,
  },
  userName: {
    fontSize: 24,
    fontWeight: '600',
    color: COLORS.white,
    marginTop: 5,
  },
  locationText: {
    color: COLORS.white,
    fontSize: 12,
    marginTop: 8,
    opacity: 0.9
  },
  notificationBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 12,
    borderRadius: 20,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 100,
  },
  quickBookCard: {
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 5,
    marginBottom: 25,
  },
  gradientCard: {
    padding: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quickBookTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 8,
  },
  quickBookSubtitle: {
    fontSize: 16,
    color: COLORS.white,
    opacity: 0.9,
  },
  carWashImage: {
    width: 120,
    height: 120,
    resizeMode: 'contain',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 20,
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 15,
    marginBottom: 25,
  },
  serviceCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    gap: 12,
    elevation: 3,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  serviceIcon: {
    marginBottom: 10,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  priceDurationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 12,
  },
  servicePrice: {
    fontSize: 14,
    color: COLORS.secondary,
    fontWeight: '700',
  },
  durationText: {
    fontSize: 12,
    color: COLORS.darkTeal,
    fontWeight: '500',
  },
  bookButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.secondary,
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    alignItems: 'center',
    gap: 5,
  },
  bookButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  popularBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: COLORS.accent,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
  },
  emergencyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 3,
  },
  emergencyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 5,
  },
  emergencySubtitle: {
    fontSize: 14,
    color: COLORS.primary,
    opacity: 0.8,
    marginBottom: 15,
  },
  emergencyBtn: {
    backgroundColor: COLORS.accent,
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 20,
  },
  emergencyBtnText: {
    color: COLORS.white,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    backgroundColor: COLORS.secondary,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
});

export default HomeScreen;