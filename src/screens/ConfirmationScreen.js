import React, { useContext, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Linking, Alert, ScrollView, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BookingContext } from '../context/BookingContext';
import PaymentMethodModal from '../components/PaymentMethodModal';

const { width } = Dimensions.get('window');

const ConfirmationScreen = ({ navigation, route }) => {
  const { addBooking } = useContext(BookingContext);
  const { service, center, slot, vehicle, serviceType } = route.params;
  const [confirmed, setConfirmed] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const handlePaymentMethod = async (method) => {
    setShowPaymentModal(false);
    
    if (method === 'cash') {
      confirmBooking();
      return;
    }

    const paymentUrls = {
      paytm: `paytmmp://merchantpayment?txnAmount=${slot.price.replace('$','')}`,
      googlepay: `upi://pay?pa=servicecenter@upi&pn=Service+Center&am=${slot.price.replace('$','')}`,
      amazonpay: 'amazonpay://pay'
    };

    try {
      const supported = await Linking.canOpenURL(paymentUrls[method]);
      if (supported) {
        await Linking.openURL(paymentUrls[method]);
        confirmBooking();
      } else {
        Alert.alert('Error', `${method.charAt(0).toUpperCase() + method.slice(1)} app not installed`);
      }
    } catch (error) {
      Alert.alert('Payment Failed', 'Please try again or use another method');
    }
  };

  const confirmBooking = () => {
    addBooking({
      service,
      center,
      slot,
      vehicle,
      serviceType,
      paymentMethod,
      date: new Date().toISOString(),
      status: 'upcoming',
      duration: slot.duration
      
    });
    
    setConfirmed(true);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start(() => {
      setTimeout(() => navigation.navigate('History'), 0);
    });
  };

  return (
    <LinearGradient colors={['#F4FAFF', '#E6F4F7']} style={styles.container}>
      <PaymentMethodModal
        visible={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onSelect={handlePaymentMethod}
      />

      {!confirmed ? (
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={[styles.content, { transform: [{ scale: scaleAnim }] }]}>
            <View style={styles.header}>
              <Text style={styles.title}>Confirm Booking</Text>
              <Text style={styles.subtitle}>Review your service details</Text>
            </View>

            <View style={styles.progressContainer}>
              <View style={[styles.progressStep, styles.activeStep]}>
                <MaterialCommunityIcons name="check" size={20} color="white" />
              </View>
              <View style={styles.progressLine} />
              <View style={styles.progressStep}>
                <Text style={styles.progressText}>2</Text>
              </View>
              <View style={styles.progressLine} />
              <View style={styles.progressStep}>
                <Text style={styles.progressText}>3</Text>
              </View>
            </View>
            <Text style={styles.progressLabel}>Confirmation → Preparation → Completion</Text>

            <View style={styles.detailCard}>
              <View style={styles.cardHeader}>
                <MaterialCommunityIcons name="car-info" size={24} color="#25CED1" />
                <Text style={styles.cardTitle}>Vehicle Details</Text>
              </View>
              <DetailItem icon="car" title="Vehicle Type" value={vehicle} />
              <DetailItem icon="clock-time-three" title="Service Type" value={serviceType} />
            </View>

            <View style={styles.detailCard}>
              <View style={styles.cardHeader}>
                <MaterialCommunityIcons name="calendar-clock" size={24} color="#25CED1" />
                <Text style={styles.cardTitle}>Time Slot</Text>
              </View>
              <View style={styles.timeSlotContainer}>
                <MaterialCommunityIcons name="clock" size={40} color="#0A2E36" />
                <Text style={styles.timeSlotText}>{slot.start} - {slot.end}</Text>
              </View>
            </View>

            <View style={styles.detailCard}>
              <View style={styles.cardHeader}>
                <MaterialCommunityIcons name="office-building" size={24} color="#25CED1" />
                <Text style={styles.cardTitle}>Service Center</Text>
              </View>
              <DetailItem icon="map-marker" title="Location" value={center.name} />
              <DetailItem icon="currency-usd" title="Total Price" value={slot.price} />
            </View>

            <View style={styles.paymentSection}>
              <Text style={styles.sectionTitle}>Payment Method</Text>
              <TouchableOpacity 
                style={[styles.paymentCard, paymentMethod === 'cash' && styles.selectedPayment]}
                onPress={() => setPaymentMethod('cash')}
              >
                <LinearGradient
                  colors={paymentMethod === 'cash' ? ['#25CED1', '#0A2E36'] : ['#FFF', '#FFF']}
                  style={styles.paymentGradient}
                >
                  <MaterialCommunityIcons name="cash" size={32} color={paymentMethod === 'cash' ? 'white' : '#25CED1'} />
                  <Text style={[styles.paymentText, paymentMethod === 'cash' && styles.selectedPaymentText]}>
                    Cash at Center
                  </Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.paymentCard, paymentMethod === 'online' && styles.selectedPayment]}
                onPress={() => {
                  setPaymentMethod('online');
                  setShowPaymentModal(true);
                }}
              >
                <LinearGradient
                  colors={paymentMethod === 'online' ? ['#25CED1', '#0A2E36'] : ['#FFF', '#FFF']}
                  style={styles.paymentGradient}
                >
                  <MaterialCommunityIcons name="credit-card-wireless" size={32} color={paymentMethod === 'online' ? 'white' : '#25CED1'} />
                  <Text style={[styles.paymentText, paymentMethod === 'online' && styles.selectedPaymentText]}>
                    Online Payment
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.confirmButton}
              onPress={() => paymentMethod === 'cash' ? confirmBooking() : setShowPaymentModal(true)}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={['#25CED1', '#0A2E36']}
                style={styles.buttonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.buttonText}>
                  {paymentMethod === 'cash' ? 'Confirm Now' : 'Proceed to Payment'}
                </Text>
                <MaterialCommunityIcons 
                  name={paymentMethod === 'cash' ? "check-circle" : "lock"} 
                  size={24} 
                  color="white" 
                />
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.securityBadge}>
              <MaterialCommunityIcons name="shield-check" size={20} color="#2ecc71" />
              <Text style={styles.securityText}>Secure SSL Encryption • 100% Safe Payments</Text>
            </View>
          </Animated.View>
        </ScrollView>
      ) : (
        <Animated.View style={[styles.successContainer, { opacity: fadeAnim }]}>
          <View style={styles.successCircle}>
            <MaterialCommunityIcons name="check" size={60} color="white" />
          </View>
          <Text style={styles.successTitle}>Booking Confirmed!</Text>
        </Animated.View>
      )}
    </LinearGradient>
  );
};

const DetailItem = ({ icon, title, value }) => (
  <View style={styles.detailItem}>
    <MaterialCommunityIcons name={icon} size={20} color="#2D93AD" />
    <View style={styles.detailTextContainer}>
      <Text style={styles.detailTitle}>{title}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#0A2E36',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: '#2D93AD',
    marginTop: 8,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 25,
  },
  progressStep: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E6F4F7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeStep: {
    backgroundColor: '#25CED1',
  },
  progressLine: {
    width: 50,
    height: 2,
    backgroundColor: '#E6F4F7',
  },
  progressText: {
    color: '#0A2E36',
    fontWeight: '700',
  },
  progressLabel: {
    textAlign: 'center',
    color: '#2D93AD',
    fontSize: 12,
    marginTop: 8,
    letterSpacing: 0.5,
  },
  detailCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#25CED1',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0A2E36',
    marginLeft: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
  },
  detailTextContainer: {
    marginLeft: 15,
  },
  detailTitle: {
    color: '#2D93AD',
    fontSize: 14,
    fontWeight: '500',
  },
  detailValue: {
    color: '#0A2E36',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 4,
  },
  timeSlotContainer: {
    alignItems: 'center',
    marginVertical: 15,
  },
  timeSlotText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0A2E36',
    marginTop: 10,
  },
  paymentSection: {
    marginVertical: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0A2E36',
    marginBottom: 15,
  },
  paymentCard: {
    borderRadius: 15,
    overflow: 'hidden',
    marginVertical: 8,
    borderWidth: 2,
    borderColor: '#E6F4F7',
  },
  selectedPayment: {
    borderColor: '#25CED1',
  },
  paymentGradient: {
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0A2E36',
    marginLeft: 15,
  },
  selectedPaymentText: {
    color: 'white',
  },
  confirmButton: {
    borderRadius: 15,
    overflow: 'hidden',
    marginTop: 20,
  },
  buttonGradient: {
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
    marginRight: 12,
  },
  securityBadge: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 25,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#ECFDF3',
  },
  securityText: {
    color: '#2ecc71',
    fontSize: 12,
    marginLeft: 8,
    fontWeight: '500',
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  successCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#25CED1',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  successTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#0A2E36',
    textAlign: 'center',
  },
  otpContainer: {
    marginTop: 30,
    alignItems: 'center',
  },
});

export default ConfirmationScreen;