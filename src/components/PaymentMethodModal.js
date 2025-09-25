import React from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const PaymentMethodModal = ({ visible, onClose, onSelect }) => {
  const paymentMethods = [
    { id: 'paytm', name: 'Paytm', icon: 'wallet' },
    { id: 'googlepay', name: 'Google Pay', icon: 'google' },
    // { id: 'amazonpay', name: 'Amazon Pay', icon: 'amazon' },
  ];

  return (
    <Modal transparent visible={visible} animationType="slide">
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <MaterialCommunityIcons name="close" size={24} color="#666" />
          </TouchableOpacity>

          <Text style={styles.modalTitle}>Select Payment Method</Text>
          
          {paymentMethods.map(method => (
            <TouchableOpacity
              key={method.id}
              style={styles.methodButton}
              onPress={() => onSelect(method.id)}
            >
              <MaterialCommunityIcons 
                name={method.icon} 
                size={28} 
                color="#25CED1" 
              />
              <Text style={styles.methodText}>{method.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    borderRadius: 15,
    padding: 25,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
  },
  methodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
    backgroundColor: '#F4FAFF',
    marginVertical: 8,
  },
  methodText: {
    marginLeft: 15,
    fontSize: 16,
    fontWeight: '500',
    color: '#0A2E36',
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    padding: 10,
  },
});

export default PaymentMethodModal;