import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const BookingDetailsScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Booking Details</Text>
      <Text style={styles.text}>This screen is a placeholder. Implement details as needed.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
  text: { fontSize: 14 },
});

export default BookingDetailsScreen;
