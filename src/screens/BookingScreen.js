import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const BookingScreen = ({ route, navigation }) => {
  // Safe parameter handling
  const { service = {} } = route.params || {};
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');

  // Error boundary
  if (!service?.name) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="warning" size={40} color="#FF6B6B" />
        <Text style={styles.errorText}>No service selected</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const timeSlots = [
    '08:00 AM', '09:00 AM', '10:00 AM',
    '02:00 PM', '03:00 PM', '04:00 PM'
  ];

  return (
    <LinearGradient colors={['#F4FAFF', '#E6F4F7']} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <LinearGradient
          colors={['#0A2E36', '#25CED1']}
          style={styles.header}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.title}>{service.name}</Text>
          <View style={{ width: 24 }} />
        </LinearGradient>

        {/* Calendar Section */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Select Date</Text>
          <Calendar
            onDayPress={(day) => setSelectedDate(day.dateString)}
            markedDates={{
              [selectedDate]: {
                selected: true,
                selectedColor: '#25CED1'
              }
            }}
            theme={{
              textSectionTitleColor: '#0A2E36',
              selectedDayBackgroundColor: '#25CED1',
              selectedDayTextColor: 'white',
              todayTextColor: '#25CED1',
              arrowColor: '#25CED1',
            }}
          />
        </View>

        {/* Time Slots */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Select Time</Text>
          <View style={styles.timeGrid}>
            {timeSlots.map((time) => (
              <TouchableOpacity
                key={time}
                style={[
                  styles.timeButton,
                  selectedTime === time && styles.selectedTime
                ]}
                onPress={() => setSelectedTime(time)}
              >
                <Text style={[
                  styles.timeText,
                  selectedTime === time && styles.selectedTimeText
                ]}>
                  {time}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Confirm Button */}
        {(selectedDate && selectedTime) && (
          <TouchableOpacity
            style={styles.confirmButton}
            onPress={() => navigation.navigate('Confirmation', {
              service,
              date: selectedDate,
              time: selectedTime
            })}
          >
            <Text style={styles.confirmText}>
              Confirm Booking - {service.price || 'N/A'}
            </Text>
            <Ionicons name="checkmark-circle" size={24} color="white" />
          </TouchableOpacity>
        )}
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  scrollContent: {
    paddingBottom: 40
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 40,
    height: 120
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: 'white',
    marginLeft: 20
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    margin: 20,
    elevation: 3
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0A2E36',
    marginBottom: 15
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  timeButton: {
    backgroundColor: '#F4FAFF',
    padding: 15,
    borderRadius: 10,
    minWidth: '30%',
    alignItems: 'center'
  },
  selectedTime: {
    backgroundColor: '#25CED1'
  },
  timeText: {
    color: '#0A2E36',
    fontWeight: '500'
  },
  selectedTimeText: {
    color: 'white',
    fontWeight: '600'
  },
  confirmButton: {
    backgroundColor: '#25CED1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 15,
    marginHorizontal: 20,
    elevation: 5
  },
  confirmText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
    marginRight: 10
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F4FAFF'
  },
  errorText: {
    fontSize: 18,
    color: '#FF6B6B',
    marginVertical: 20
  },
  backButton: {
    backgroundColor: '#25CED1',
    padding: 15,
    borderRadius: 10
  },
  buttonText: {
    color: 'white',
    fontWeight: '600'
  }
});

export default BookingScreen;