// HistoryScreen.js
import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Linking, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import OTPModal from '../components/OTPModal';
import { BookingContext } from '../context/BookingContext';

const HistoryScreen = ({ navigation }) => {
  const { bookings, updateBooking, cancelBooking, completeBooking } = useContext(BookingContext);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showOTPModal, setShowOTPModal] = useState(false);
  const [selectedTab, setSelectedTab] = useState('active');

  const handleCancel = (bookingId) => {
    Alert.alert(
      "Confirm Cancellation",
      "Are you sure you want to cancel this booking?",
      [
        { text: "No", style: "cancel" },
        { text: "Yes", onPress: () => cancelBooking(bookingId) }
      ]
    );
  };

  const handleTrack = (center) => {
    const lat = center.location.latitude;
    const lng = center.location.longitude;
    const url = Platform.select({
      ios: `maps://app?daddr=${lat},${lng}`,
      android: `google.navigation:q=${lat},${lng}`
    });
    Linking.openURL(url);
  };

  const handleOTPConfirm = (enteredOTP) => {
    if (enteredOTP === selectedBooking?.otp) {
      updateBooking(selectedBooking.id, { status: 'in-progress', timer: selectedBooking.duration });
      setShowOTPModal(false);
    } else {
      Alert.alert("Invalid OTP", "Please enter correct OTP");
    }
  };

  const getFilteredBookings = () => {
    switch(selectedTab) {
      case 'active': return bookings.filter(b => ['upcoming', 'in-progress'].includes(b.status));
      case 'past': return bookings.filter(b => b.status === 'completed');
      case 'cancelled': return bookings.filter(b => b.status === 'cancelled');
      default: return [];
    }
  };

  const BookingCard = ({ booking }) => (
    <View style={[styles.card, styles[booking.status]]}>
      <View style={styles.cardHeader}>
        <Text style={styles.serviceName}>{booking.service.name}</Text>
        <View style={[styles.statusBadge, styles[`${booking.status}Badge`]]}>
          <Text style={styles.statusText}>{booking.status.replace('-', ' ').toUpperCase()}</Text>
        </View>
      </View>
      
      <View style={styles.detailRow}>
        <Ionicons name="time-outline" size={18} color="#4a5568" />
        <Text style={styles.detailText}>
          {new Date(booking.date).toLocaleDateString()} • {booking.slot.start} - {booking.slot.end}
        </Text>
      </View>

      <View style={styles.detailRow}>
        <Ionicons name="location-outline" size={18} color="#4a5568" />
        <Text style={styles.detailText}>{booking.center.name}</Text>
      </View>

      <View style={styles.detailRow}>
        <Ionicons name="wallet-outline" size={18} color="#4a5568" />
        <Text style={styles.detailText}>
          Paid via {booking.paymentMethod} • {booking.slot.price}
        </Text>
      </View>

      {booking.status === 'upcoming' && (
        <View style={styles.otpContainer}>
          <Ionicons name="key-outline" size={18} color="#25CED1" />
          <Text style={styles.otpText}>Service OTP: {booking.otp}</Text>
        </View>
      )}

      {booking.status === 'in-progress' && (
        <View style={styles.timerContainer}>
          <Ionicons name="hourglass-outline" size={24} color="#25CED1" />
          <Text style={styles.timerText}>
            {Math.floor(booking.timer / 60)}:{(booking.timer % 60).toString().padStart(2, '0')}
          </Text>
        </View>
      )}

      <View style={styles.buttonContainer}>
        {booking.status === 'upcoming' && (
          <>
            <TouchableOpacity 
              style={[styles.actionButton, styles.cancelButton]}
              onPress={() => handleCancel(booking.id)}
            >
              <Ionicons name="close-circle-outline" size={18} color="white" />
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.trackButton]}
              onPress={() => handleTrack(booking.center)}
            >
              <Ionicons name="navigate-outline" size={18} color="white" />
              <Text style={styles.buttonText}>Track</Text>
            </TouchableOpacity>
          </>
        )}

        {booking.status === 'in-progress' && (
          <>
            <TouchableOpacity
              style={[styles.actionButton, styles.completeButton]}
              onPress={() => completeBooking(booking.id)}
            >
              <Ionicons name="checkmark-done-outline" size={18} color="white" />
              <Text style={styles.buttonText}>Complete</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.startButton]}
              onPress={() => {
                setSelectedBooking(booking);
                setShowOTPModal(true);
              }}
            >
              <Ionicons name="lock-open-outline" size={18} color="white" />
              <Text style={styles.buttonText}>Start</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient 
        colors={['#0A2E36', '#25CED1']} 
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text style={styles.headerTitle}>Booking Details</Text>
      </LinearGradient>

      <View style={styles.tabContainer}>
        {['active', 'past', 'cancelled'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tabButton, selectedTab === tab && styles.activeTab]}
            onPress={() => setSelectedTab(tab)}
          >
            <Text style={[styles.tabText, selectedTab === tab && styles.activeTabText]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
            {selectedTab === tab && <View style={styles.tabIndicator} />}
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scrollView}>
        {getFilteredBookings().length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={60} color="#cbd5e0" />
            <Text style={styles.emptyText}>No bookings found</Text>
          </View>
        ) : (
          getFilteredBookings().map(booking => (
            <BookingCard key={booking.id} booking={booking} />
          ))
        )}

        <OTPModal
          visible={showOTPModal}
          onClose={() => setShowOTPModal(false)}
          onConfirm={handleOTPConfirm}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: 'white',
    letterSpacing: 0.5,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    marginHorizontal: 20,
    marginTop: -15,
    borderRadius: 15,
    padding: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 15,
    position: 'relative',
  },
  activeTab: {
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  activeTabText: {
    color: '#0A2E36',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 5,
    height: 3,
    width: '50%',
    backgroundColor: '#25CED1',
    borderRadius: 2,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  upcoming: { borderLeftWidth: 6, borderLeftColor: '#25CED1' },
  'in-progress': { borderLeftWidth: 6, borderLeftColor: '#F59E0B' },
  completed: { borderLeftWidth: 6, borderLeftColor: '#10B981' },
  cancelled: { borderLeftWidth: 6, borderLeftColor: '#EF4444' },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  serviceName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0A2E36',
    maxWidth: '70%',
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  upcomingBadge: { backgroundColor: '#E3F9FC' },
  'in-progressBadge': { backgroundColor: '#FEF3C7' },
  completedBadge: { backgroundColor: '#D1FAE5' },
  cancelledBadge: { backgroundColor: '#FEE2E2' },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  upcomingBadgeText: { color: '#0A2E36' },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 10,
  },
  detailText: {
    color: '#475569',
    fontSize: 14,
    flexShrink: 1,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 15,
    gap: 10,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 10,
    gap: 6,
  },
  cancelButton: { backgroundColor: '#EF4444' },
  trackButton: { backgroundColor: '#25CED1' },
  completeButton: { backgroundColor: '#10B981' },
  startButton: { backgroundColor: '#0A2E36' },
  buttonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  otpContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDFF',
    padding: 12,
    borderRadius: 10,
    marginTop: 10,
    gap: 8,
  },
  otpText: {
    color: '#25CED1',
    fontWeight: '700',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDFF',
    padding: 12,
    borderRadius: 10,
    marginTop: 10,
    gap: 8,
  },
  timerText: {
    color: '#0A2E36',
    fontWeight: '700',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  emptyText: {
    fontSize: 16,
    color: '#94A3B8',
    marginTop: 15,
  },
  scrollView: {
    paddingVertical: 20,
  },
});

export default HistoryScreen;