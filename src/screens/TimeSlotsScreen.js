// TimeSlotsScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ScrollView, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import moment from 'moment';

const { width } = Dimensions.get('window');

const TimeSlotsScreen = ({ route, navigation }) => {
  const { service = {}, center = {}, isUrgent = false } = route.params || {};
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [selectedServiceType, setSelectedServiceType] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [timeSlots, setTimeSlots] = useState([]);

  // Enhanced vehicle configuration with pricing and details
  const vehicleTypes = {
    Bike: {
      icon: 'bicycle',
      services: {
        basic: {
          duration: 25,
          price: '$20',
          details: ['Exterior Wash', 'Drying', 'Tire Clean'],
          color: '#2ecc71'
        },
        premium: {
          duration: 35,
          price: '$35',
          details: ['Full Exterior', 'Interior Vacuum', 'Polish', 'Tire Shine'],
          color: '#9b59b6'
        }
      }
    },
    Car: {
      icon: 'car',
      services: {
        basic: {
          duration: 35,
          price: '$35',
          details: ['Exterior Wash', 'Drying', 'Window Clean'],
          color: '#2ecc71'
        },
        premium: {
          duration: 55,
          price: '$55',
          details: ['Full Exterior', 'Interior Detail', 'Wax Polish', 'Air Freshener'],
          color: '#9b59b6'
        }
      }
    },
    SUV: {
      icon: 'car-sport',
      services: {
        basic: {
          duration: 45,
          price: '$45',
          details: ['Exterior Wash', 'Drying', 'Mat Clean'],
          color: '#2ecc71'
        },
        premium: {
          duration: 65,
          price: '$65',
          details: ['Full Exterior', 'Leather Treatment', 'Underbody Wash', 'Engine Clean'],
          color: '#9b59b6'
        }
      }
    }
  };

  const generateTimeSlots = () => {
    if (!selectedVehicle || !selectedServiceType) return;

    const serviceConfig = vehicleTypes[selectedVehicle].services[selectedServiceType];
    const slots = [];
    const start = moment().set({ hour: 9, minute: 0 });
    const end = moment().set({ hour: 18, minute: 0 });

    while (start.isBefore(end)) {
      const slotStart = moment(start);
      const slotEnd = moment(start).add(serviceConfig.duration, 'minutes');
      
      // Updated booking check logic
      const isBooked = center.bookings?.some(booking => {
        const bookingStart = moment(booking.start, 'HH:mm');
        const bookingEnd = moment(booking.end, 'HH:mm');
        return (
          (slotStart.isBetween(bookingStart, bookingEnd, null, '[]') ||
          slotEnd.isBetween(bookingStart, bookingEnd, null, '[]')) && 
          ['booked', 'in-progress'].includes(booking.status))
      });

      // Check if slot exceeds closing time
      const isValid = slotEnd.isSameOrBefore(end);

      slots.push({
        start: slotStart.format('HH:mm'),
        end: slotEnd.format('HH:mm'),
        duration: serviceConfig.duration,
        available: !isBooked && isValid,
        price: serviceConfig.price,
        details: serviceConfig.details
      });

      start.add(15, 'minutes');
    }

    setTimeSlots(slots);
  };

  useEffect(generateTimeSlots, [selectedVehicle, selectedServiceType]);

  const Header = () => (
    <LinearGradient colors={['#0A2E36', '#25CED1']} style={styles.header}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={28} color="white" />
      </TouchableOpacity>
      <View style={styles.headerText}>
        <Text style={styles.headerTitle}>{service.name}</Text>
        <Text style={styles.headerSubtitle}>{center.name}</Text>
      </View>
    </LinearGradient>
  );

  return (
    <View style={styles.container}>
      <Header />
      <ScrollView contentContainerStyle={styles.content}>
        {/* Vehicle Selection */}
        <Text style={styles.sectionTitle}>Select Vehicle Type</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {Object.keys(vehicleTypes).map(vehicle => (
            <TouchableOpacity
              key={vehicle}
              style={[
                styles.vehicleCard,
                selectedVehicle === vehicle && styles.selectedVehicle
              ]}
              onPress={() => setSelectedVehicle(vehicle)}
            >
              <Ionicons
                name={vehicleTypes[vehicle].icon}
                size={32}
                color={selectedVehicle === vehicle ? '#25CED1' : '#666'}
              />
              <Text style={[
                styles.vehicleText,
                selectedVehicle === vehicle && styles.selectedVehicleText
              ]}>
                {vehicle}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Service Type Selection */}
        {selectedVehicle && (
          <>
            <Text style={styles.sectionTitle}>Select Service Type</Text>
            <View style={styles.serviceTypeContainer}>
              {Object.keys(vehicleTypes[selectedVehicle].services).map(serviceType => {
                const serviceConfig = vehicleTypes[selectedVehicle].services[serviceType];
                return (
                  <TouchableOpacity
                    key={serviceType}
                    style={[
                      styles.serviceButton,
                      { backgroundColor: serviceConfig.color + '20' },
                      selectedServiceType === serviceType && {
                        borderColor: serviceConfig.color,
                        backgroundColor: serviceConfig.color + '30'
                      }
                    ]}
                    onPress={() => setSelectedServiceType(serviceType)}
                  >
                    <Text style={[styles.serviceText, { color: serviceConfig.color }]}>
                      {serviceType.charAt(0).toUpperCase() + serviceType.slice(1)} Wash
                    </Text>
                    <Text style={styles.priceText}>{serviceConfig.price}</Text>
                    <View style={styles.detailsContainer}>
                      {serviceConfig.details.map((detail, index) => (
                        <Text key={index} style={styles.detailItem}>
                          • {detail}
                        </Text>
                      ))}
                    </View>
                    <Text style={styles.durationText}>
                      Duration: {serviceConfig.duration} mins
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}

        {/* Time Slots Grid */}
        {selectedServiceType && (
          <>
            <Text style={styles.sectionTitle}>Available Time Slots</Text>
            <View style={styles.slotGrid}>
              {timeSlots.map((slot, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.slotButton,
                    !slot.available && styles.disabledSlot,
                    selectedSlot?.start === slot.start && styles.selectedSlot,
                    { backgroundColor: selectedServiceType === 'premium' ? '#9b59b620' : '#2ecc7120' }
                  ]}
                  onPress={() => slot.available && setSelectedSlot(slot)}
                  disabled={!slot.available}
                >
                  <Text style={[
                    styles.slotText,
                    !slot.available && styles.disabledText,
                    selectedSlot?.start === slot.start && styles.selectedText
                  ]}>
                    {slot.start} - {slot.end}
                  </Text>
                  {!slot.available && (
                    <Ionicons 
                      name="lock-closed" 
                      size={16} 
                      color="#e74c3c" 
                      style={styles.lockIcon} 
                    />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {/* Confirm Button */}
        {selectedSlot && (
          <TouchableOpacity
            style={[
              styles.confirmButton,
              { backgroundColor: selectedServiceType === 'premium' ? '#9b59b6' : '#2ecc71' }
            ]}
            onPress={() => navigation.navigate('Confirmation', {
              service,
              center,
              slot: selectedSlot,
              vehicle: selectedVehicle,
              serviceType: selectedServiceType,
              isUrgent
            })}
          >
            <Text style={styles.confirmText}>Confirm {selectedServiceType} Booking</Text>
            <Ionicons name="arrow-forward" size={24} color="white" />
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4FAFF'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingTop: 40,
    height: 120
  },
  headerText: {
    marginLeft: 20
  },
  headerTitle: {
    fontSize: 22,
    color: 'white',
    fontWeight: '700'
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#BBE1FA',
    marginTop: 4
  },
  content: {
    padding: 20
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0A2E36',
    marginVertical: 15
  },
  vehicleCard: {
    width: 100,
    height: 100,
    backgroundColor: 'white',
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
    elevation: 3
  },
  selectedVehicle: {
    borderWidth: 2,
    borderColor: '#25CED1'
  },
  vehicleText: {
    marginTop: 8,
    color: '#666',
    fontWeight: '500'
  },
  selectedVehicleText: {
    color: '#25CED1'
  },
  serviceTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 15
  },
  serviceButton: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 15,
    borderWidth: 2,
    borderColor: 'transparent'
  },
  serviceText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8
  },
  priceText: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 10
  },
  detailsContainer: {
    marginBottom: 10
  },
  detailItem: {
    color: '#666',
    fontSize: 12,
    lineHeight: 18
  },
  durationText: {
    color: '#888',
    fontSize: 12,
    marginTop: 5
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  slotButton: {
    width: (width - 60) / 2,
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd'
  },
  disabledSlot: {
    backgroundColor: '#f8f9fa',
    borderColor: '#eee'
  },
  selectedSlot: {
    borderColor: '#25CED1',
    backgroundColor: '#25CED110'
  },
  slotText: {
    fontWeight: '600',
    color: '#2c3e50'
  },
  disabledText: {
    color: '#95a5a6'
  },
  lockIcon: {
    position: 'absolute',
    top: 5,
    right: 5
  },
  confirmButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 15,
    marginTop: 25,
    elevation: 5
  },
  confirmText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
    marginRight: 10
  },
});

export default TimeSlotsScreen;