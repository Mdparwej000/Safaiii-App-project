import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import moment from 'moment';

const ServiceCentersScreen = ({ navigation, route }) => {
  const { service } = route.params || {};

  const isValidService = service?.id !== undefined && 
                        service?.name && 
                        service?.price;

  if (!isValidService) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={40} color="#FF6B6B" />
        <Text style={styles.errorText}>Invalid service selection</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const serviceCenters = [
    {
      id: 1,
      name: 'Elite Auto Care',
      latitude: 37.78825,
      longitude: -122.4324,
      bookings: [ 
        {
          slot: '09:00',
          end: '10:00',
          status: 'booked'
        }
      ],
      rating: 3.3,
      distance: 2.3,
      image: require('../assets/wash12.jpg'),
      services: ['Car Wash', 'Oil Change', 'AC Repair'],
      slots: ['09:00', '10:30', '14:00', '15:30'],
      nextSlot: '16:45',
      acceptsUrgent: true,
      openingHours: { open: '09:00', close: '18:00' },
      currentJobs: [
        { 
          vehicle: 'Car', 
          service: 'Premium Wash', 
          endTime: moment().add(25, 'minutes').toISOString() // Serialized timestamp
        }
      ]
    },
    // Add other centers with same timestamp format...
  ];

  const getCurrentStatus = (center) => {
    const now = moment();
    const open = moment(center.openingHours.open, 'HH:mm');
    const close = moment(center.openingHours.close, 'HH:mm');
    
    if (!now.isBetween(open, close)) return 'Closed';
    if (center.currentJobs.filter(job => moment(job.endTime).isAfter(now)).length > 2) return 'Busy';
    return 'Available';
  };

  const isSlotBooked = (center, slotTime) => {
    return center.bookings?.some(booking => 
      booking.slot === slotTime && 
      ['booked', 'in-progress'].includes(booking.status)
    );
  };

  const renderServiceCenter = ({ item }) => (
    <TouchableOpacity
      style={styles.centerCard}
      onPress={() => navigation.navigate('TimeSlots', { 
        center: {
          ...item,
          currentJobs: item.currentJobs.map(job => ({
            ...job,
            endTime: job.endTime // Already serialized
          }))
        },
        service: service
      })}
    >
      <Image source={item.image} style={styles.centerImage} />
      <View style={styles.overlay} />
      <View style={styles.contentContainer}>
        <View style={styles.headerRow}>
          <Text style={styles.centerName}>{item.name}</Text>
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={16} color="#FFD700" />
            <Text style={styles.ratingText}>{item.rating}</Text>
          </View>
        </View>

        <View style={[styles.statusBadge, getCurrentStatus(item) === 'Busy' && styles.busyStatus]}>
          <Ionicons 
            name={getCurrentStatus(item) === 'Available' ? 'checkmark-circle' : 'time'} 
            size={14} 
            color="#fff" 
          />
          <Text style={styles.statusText}>{getCurrentStatus(item)}</Text>
        </View>

        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <Ionicons name="location" size={16} color="#25CED1" />
            <Text style={styles.detailText}>{item.distance} km</Text>
          </View>
          
          <View style={styles.detailItem}>
            <Ionicons name="time" size={16} color="#25CED1" />
            <Text style={styles.detailText}>
              {item.openingHours.open} - {item.openingHours.close}
            </Text>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.servicesContainer}>
          {item.services.map((service, index) => (
            <View key={index} style={styles.serviceTag}>
              <Text style={styles.serviceTagText}>{service}</Text>
            </View>
          ))}
          {item.acceptsUrgent && (
            <View style={[styles.serviceTag, styles.urgentTag]}>
              <Ionicons name="flash" size={12} color="#FFF" />
              <Text style={[styles.serviceTagText, styles.urgentText]}>Urgent Service</Text>
            </View>
          )}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.slotsContainer}>
          {item.slots.map((slot, index) => (
            <View 
              key={index} 
              style={[
                styles.timeSlot, 
                isSlotBooked(item, slot) && styles.bookedSlot
              ]}
            >
              {isSlotBooked(item, slot) && (
                <Ionicons name="lock-closed" size={16} color="#FF6B6B" />
              )}
              <Text style={styles.slotText}>{slot}</Text>
            </View>
          ))}
        </ScrollView>
      </View>
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={['#F4FAFF', '#E6F4F7']} style={styles.container}>
      <LinearGradient
        colors={['#0A2E36', '#25CED1']}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{service.name} Centers</Text>
      </LinearGradient>

      <FlatList
        data={serviceCenters}
        renderItem={renderServiceCenter}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </LinearGradient>
  );
};

// Keep all styles EXACTLY as they were originally
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F4FAFF',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#FF6B6B',
    marginBottom: 20,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  backButton: {
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFF',
  },
  centerCard: {
    backgroundColor: '#FFF',
    borderRadius: 15,
    margin: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  centerImage: {
    width: '100%',
    height: 180,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  contentContainer: {
    padding: 15,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  centerName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0A2E36',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(37,206,209,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ratingText: {
    marginLeft: 4,
    color: '#25CED1',
    fontWeight: '600',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#25CED1',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  busyStatus: {
    backgroundColor: '#FF6B6B',
  },
  statusText: {
    color: '#FFF',
    fontSize: 12,
    marginLeft: 4,
    fontWeight: '500',
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    marginLeft: 6,
    color: '#2D93AD',
    fontSize: 14,
  },
  servicesContainer: {
    marginBottom: 12,
  },
  serviceTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F7F8',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  serviceTagText: {
    color: '#25CED1',
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  urgentTag: {
    backgroundColor: '#FF6B6B',
  },
  urgentText: {
    color: '#FFF',
  },
  slotsContainer: {
    borderTopWidth: 1,
    borderTopColor: '#EEE',
    paddingTop: 12,
  },
  timeSlot: {
    backgroundColor: '#25CED1',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginRight: 8,
  },
  slotText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '500',
  },
  nextSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF0F0',
    borderRadius: 8,
    padding: 10,
  },
  nextSlotText: {
    color: '#FF6B6B',
    marginLeft: 6,
    fontSize: 14,
  },
  listContent: {
    paddingBottom: 20,
  },
});

export default ServiceCentersScreen;