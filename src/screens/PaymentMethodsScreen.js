import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  Image, TextInput, KeyboardAvoidingView, Platform 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';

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

const PaymentMethodsScreen = ({ navigation }) => {
  const [cards, setCards] = useState([
    { id: '1', type: 'visa', last4: '4231', expiry: '12/25', default: true },
    { id: '2', type: 'mastercard', last4: '5542', expiry: '08/24', default: false },
  ]);
  
  const [newCard, setNewCard] = useState({
    number: '',
    name: '',
    expiry: '',
    cvc: '',
    save: true,
  });
  
  const [addingCard, setAddingCard] = useState(false);

  const handleAddCard = () => {
    if (!newCard.number || !newCard.name || !newCard.expiry || !newCard.cvc) {
      alert('Please fill all fields');
      return;
    }
    
    if (newCard.number.length < 16) {
      alert('Please enter a valid card number');
      return;
    }
    
    const last4 = newCard.number.slice(-4);
    const cardType = newCard.number.startsWith('4') ? 'visa' : 'mastercard';
    
    setCards([
      ...cards,
      { 
        id: Date.now().toString(), 
        type: cardType, 
        last4, 
        expiry: newCard.expiry,
        default: false
      }
    ]);
    
    setNewCard({ number: '', name: '', expiry: '', cvc: '', save: true });
    setAddingCard(false);
    alert('Card added successfully!');
  };

  const setAsDefault = (id) => {
    setCards(cards.map(card => ({
      ...card,
      default: card.id === id
    })));
  };

  const removeCard = (id) => {
    setCards(cards.filter(card => card.id !== id));
  };

  return (
    <View style={styles.container}>
      <LinearGradient 
        colors={[COLORS.primary, COLORS.secondary]} 
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment Methods</Text>
        <View style={{ width: 24 }} />
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>Your Payment Cards</Text>
        
        {cards.map(card => (
          <View key={card.id} style={styles.cardContainer}>
            <LinearGradient
              colors={[COLORS.secondary, COLORS.darkTeal]}
              style={styles.card}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.cardHeader}>
                <Image 
                  // source={card.type === 'visa' 
                  //   ? require('../assets/visa.png') 
                  //   : require('../assets/mastercard.png')} 
                  style={styles.cardLogo} 
                />
                {card.default && (
                  <View style={styles.defaultBadge}>
                    <Text style={styles.defaultText}>DEFAULT</Text>
                  </View>
                )}
              </View>
              
              <Text style={styles.cardNumber}>•••• •••• •••• {card.last4}</Text>
              
              <View style={styles.cardFooter}>
                <View>
                  <Text style={styles.cardLabel}>Card Holder</Text>
                  <Text style={styles.cardValue}>John Doe</Text>
                </View>
                <View>
                  <Text style={styles.cardLabel}>Expires</Text>
                  <Text style={styles.cardValue}>{card.expiry}</Text>
                </View>
              </View>
            </LinearGradient>
            
            <View style={styles.cardActions}>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => setAsDefault(card.id)}
              >
                <MaterialCommunityIcons 
                  name={card.default ? "check-circle" : "radiobox-marked"} 
                  size={24} 
                  color={card.default ? COLORS.secondary : COLORS.gray} 
                />
                <Text style={[
                  styles.actionText,
                  { color: card.default ? COLORS.secondary : COLORS.gray }
                ]}>
                  {card.default ? 'Default' : 'Set as Default'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => removeCard(card.id)}
              >
                <MaterialCommunityIcons name="trash-can" size={24} color={COLORS.accent} />
                <Text style={[styles.actionText, { color: COLORS.accent }]}>Remove</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
        
        {!addingCard ? (
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => setAddingCard(true)}
          >
            <LinearGradient
              colors={[COLORS.secondary, COLORS.darkTeal]}
              style={styles.addButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name="add" size={28} color={COLORS.white} />
              <Text style={styles.addButtonText}>Add New Card</Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : (
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Add New Card</Text>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Card Number</Text>
              <TextInput
                style={styles.input}
                placeholder="1234 5678 9012 3456"
                value={newCard.number}
                onChangeText={text => setNewCard({...newCard, number: text.replace(/\s/g, '')})}
                keyboardType="number-pad"
                maxLength={16}
              />
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Name on Card</Text>
              <TextInput
                style={styles.input}
                placeholder="John Doe"
                value={newCard.name}
                onChangeText={text => setNewCard({...newCard, name: text})}
              />
            </View>
            
            <View style={styles.row}>
              <View style={[styles.inputContainer, { flex: 1, marginRight: 15 }]}>
                <Text style={styles.inputLabel}>Expiry Date</Text>
                <TextInput
                  style={styles.input}
                  placeholder="MM/YY"
                  value={newCard.expiry}
                  onChangeText={text => setNewCard({...newCard, expiry: text})}
                />
              </View>
              
              <View style={[styles.inputContainer, { flex: 1 }]}>
                <Text style={styles.inputLabel}>CVC</Text>
                <TextInput
                  style={styles.input}
                  placeholder="123"
                  value={newCard.cvc}
                  onChangeText={text => setNewCard({...newCard, cvc: text})}
                  keyboardType="number-pad"
                  maxLength={3}
                />
              </View>
            </View>
            
            <View style={styles.saveOption}>
              <MaterialCommunityIcons 
                name={newCard.save ? "checkbox-marked" : "checkbox-blank-outline"} 
                size={24} 
                color={newCard.save ? COLORS.secondary : COLORS.gray} 
                onPress={() => setNewCard({...newCard, save: !newCard.save})}
              />
              <Text style={styles.saveText}>Save this card for future payments</Text>
            </View>
            
            <View style={styles.formButtons}>
              <TouchableOpacity 
                style={[styles.formButton, styles.cancelButton]}
                onPress={() => setAddingCard(false)}
              >
                <Text style={[styles.formButtonText, { color: COLORS.primary }]}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.formButton, styles.submitButton]}
                onPress={handleAddCard}
              >
                <LinearGradient
                  colors={[COLORS.secondary, COLORS.darkTeal]}
                  style={styles.submitGradient}
                >
                  <Text style={styles.formButtonText}>Add Card</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.foam,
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 20,
  },
  cardContainer: {
    marginBottom: 25,
  },
  card: {
    borderRadius: 20,
    padding: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  cardLogo: {
    width: 60,
    height: 40,
    resizeMode: 'contain',
  },
  defaultBadge: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  defaultText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  cardNumber: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 2,
    marginBottom: 30,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 5,
  },
  cardValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '500',
  },
  addButton: {
    borderRadius: 20,
    overflow: 'hidden',
    marginTop: 10,
  },
  addButtonGradient: {
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  addButtonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 10,
  },
  formCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 25,
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 20,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: COLORS.gray,
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
  },
  saveOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  saveText: {
    fontSize: 16,
    color: COLORS.primary,
    marginLeft: 10,
  },
  formButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  formButton: {
    flex: 1,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: COLORS.foam,
    marginRight: 10,
    padding: 15,
  },
  submitButton: {
    marginLeft: 10,
    overflow: 'hidden',
    borderRadius: 12,
  },
  submitGradient: {
    padding: 15,
    width: '100%',
    alignItems: 'center',
  },
  formButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
  },
});

export default PaymentMethodsScreen;