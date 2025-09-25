import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  Switch, Platform 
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

const NotificationSettingsScreen = ({ navigation }) => {
  const [notificationSettings, setNotificationSettings] = useState({
    bookingUpdates: true,
    promotions: true,
    paymentReminders: true,
    newServices: false,
    ratingReminders: true,
    sound: true,
    vibrate: true,
  });

  const toggleSetting = (setting) => {
    setNotificationSettings({
      ...notificationSettings,
      [setting]: !notificationSettings[setting]
    });
  };

  const notificationTypes = [
    { 
      icon: 'calendar-check', 
      title: 'Booking Updates', 
      description: 'Confirmations, changes and reminders',
      setting: 'bookingUpdates'
    },
    { 
      icon: 'tag', 
      title: 'Promotions', 
      description: 'Special offers and discounts',
      setting: 'promotions'
    },
    { 
      icon: 'credit-card', 
      title: 'Payment Reminders', 
      description: 'Upcoming and failed payments',
      setting: 'paymentReminders'
    },
    { 
      icon: 'washing-machine', 
      title: 'New Services', 
      description: 'New service offerings in your area',
      setting: 'newServices'
    },
    { 
      icon: 'star', 
      title: 'Rating Reminders', 
      description: 'Rate your completed services',
      setting: 'ratingReminders'
    },
  ];

  const notificationPreferences = [
    { 
      icon: 'volume-high', 
      title: 'Sound', 
      setting: 'sound'
    },
    { 
      icon: 'vibrate', 
      title: 'Vibrate', 
      setting: 'vibrate'
    },
  ];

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
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={{ width: 24 }} />
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>Notification Types</Text>
        <View style={styles.card}>
          {notificationTypes.map((item, index) => (
            <View 
              key={index} 
              style={[styles.notificationItem, index < notificationTypes.length - 1 && styles.borderBottom]}
            >
              <LinearGradient
                colors={[COLORS.secondary, COLORS.darkTeal]}
                style={styles.notificationIcon}
              >
                <MaterialCommunityIcons name={item.icon} size={20} color={COLORS.white} />
              </LinearGradient>
              
              <View style={styles.notificationText}>
                <Text style={styles.notificationTitle}>{item.title}</Text>
                <Text style={styles.notificationDescription}>{item.description}</Text>
              </View>
              
              <Switch 
                value={notificationSettings[item.setting]} 
                onValueChange={() => toggleSetting(item.setting)}
              />
            </View>
          ))}
        </View>
        
        <Text style={[styles.sectionTitle, { marginTop: 30 }]}>Notification Preferences</Text>
        <View style={styles.card}>
          {notificationPreferences.map((item, index) => (
            <View 
              key={index} 
              style={[styles.notificationItem, index < notificationPreferences.length - 1 && styles.borderBottom]}
            >
              <MaterialCommunityIcons name={item.icon} size={24} color={COLORS.primary} />
              <Text style={styles.preferenceTitle}>{item.title}</Text>
              <Switch 
                value={notificationSettings[item.setting]} 
                onValueChange={() => toggleSetting(item.setting)}
                style={{ marginLeft: 'auto' }}
              />
            </View>
          ))}
        </View>
        
        <Text style={[styles.sectionTitle, { marginTop: 30 }]}>Quiet Hours</Text>
        <View style={styles.card}>
          <View style={styles.quietHours}>
              <Ionicons name="moon" size={24} color="black" />
            <View style={styles.quietHoursText}>
              <Text style={styles.quietHoursTitle}>Enable Quiet Hours</Text>
              <Text style={styles.quietHoursDescription}>Mute notifications during specified hours</Text>
            </View>
            <Switch value={false} onValueChange={() => {}} />
          </View>
          
          {false && (
            <View style={styles.timePicker}>
              <View style={styles.timeOption}>
                <Text style={styles.timeLabel}>From</Text>
                <Text style={styles.timeValue}>10:00 PM</Text>
              </View>
              <View style={styles.timeOption}>
                <Text style={styles.timeLabel}>To</Text>
                <Text style={styles.timeValue}>7:00 AM</Text>
              </View>
            </View>
          )}
        </View>
        
        <TouchableOpacity style={styles.helpCard}>
          <LinearGradient
            colors={[COLORS.secondary, COLORS.darkTeal]}
            style={styles.helpIcon}
          >
            <MaterialCommunityIcons name="help-circle" size={24} color={COLORS.white} />
          </LinearGradient>
          <Text style={styles.helpText}>Need help with notification settings?</Text>
          <Ionicons name="chevron-forward" size={18} color={COLORS.gray} />
        </TouchableOpacity>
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
    marginBottom: 15,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
  },
  borderBottom: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  notificationText: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
  notificationDescription: {
    fontSize: 13,
    color: COLORS.gray,
    marginTop: 3,
  },
  preferenceTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.primary,
    marginLeft: 15,
  },
  quietHours: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  quietHoursText: {
    flex: 1,
    marginLeft: 15,
  },
  quietHoursTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
  quietHoursDescription: {
    fontSize: 13,
    color: COLORS.gray,
    marginTop: 3,
  },
  timePicker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  timeOption: {
    flex: 1,
    alignItems: 'center',
  },
  timeLabel: {
    fontSize: 14,
    color: COLORS.gray,
    marginBottom: 5,
  },
  timeValue: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.primary,
  },
  helpCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  helpIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  helpText: {
    flex: 1,
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: '500',
    marginLeft: 15,
  },
});

export default NotificationSettingsScreen;