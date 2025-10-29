import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BookingProvider } from './src/context/BookingContext';
import { AuthProvider } from './src/context/AuthContext';

// Screens
import HomeScreen from './src/screens/HomeScreen';
import NotificationScreen from './src/screens/NotificationScreen';
import BookingScreen from './src/screens/BookingScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import LogoScreen from './src/screens/LogoScreen';
import LoginScreen from './src/screens/auth/LoginScreen';
import SignupScreen from './src/screens/auth/SignupScreen';
import ForgotPasswordScreen from './src/screens/auth/ForgotPasswordScreen';
import ServiceCentersScreen from './src/screens/ServiceCentersScreen';
import TimeSlotsScreen from './src/screens/TimeSlotsScreen';
import ConfirmationScreen from './src/screens/ConfirmationScreen';
import ProviderRegistrationScreen from './src/screens/ProviderRegistrationScreen'; 

import SecuritySettingsScreen from './src/screens/SecuritySettingsScreen';
import PaymentMethodsScreen from './src/screens/PaymentMethodsScreen';
import NotificationSettingsScreen from './src/screens/NotificationSettingsScreen';
import HelpCenterScreen from './src/screens/HelpCenterScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Service Flow Stack
const ServiceFlowStack = () => (
  <Stack.Navigator 
    screenOptions={{ 
      headerShown: false,
      animation: 'slide_from_right'
    }}
  >
    <Stack.Screen name="HomeMain" component={HomeScreen} />
    <Stack.Screen name="Notifications" component={NotificationScreen} />
    <Stack.Screen name="ServiceCenters" component={ServiceCentersScreen} />
    <Stack.Screen name="TimeSlots" component={TimeSlotsScreen} />
    <Stack.Screen name="Confirmation" component={ConfirmationScreen} />
  </Stack.Navigator>
);

// Profile Stack Navigator
const ProfileStack = () => (
  <Stack.Navigator 
    screenOptions={{ 
      headerShown: false,
      animation: 'slide_from_right'
    }}
  >
    <Stack.Screen name="ProfileMain" component={ProfileScreen} />
    <Stack.Screen name="SecuritySettings" component={SecuritySettingsScreen} />
    <Stack.Screen name="PaymentMethods" component={PaymentMethodsScreen} />
    <Stack.Screen name="NotificationSettings" component={NotificationSettingsScreen} />
    <Stack.Screen name="HelpCenter" component={HelpCenterScreen} />
    <Stack.Screen name="ProviderRegistration" component={ProviderRegistrationScreen} />
  </Stack.Navigator>
);

// Main Tab Navigator
const MainTabNavigator = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ color, size }) => {
        const icons = {
          Home: 'home',
          Booking: 'calendar-clock',
          History: 'history',
          Profile: 'account',
        };
        return <MaterialCommunityIcons name={icons[route.name]} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#25CED1',
      tabBarInactiveTintColor: '#0A2E36',
      tabBarStyle: {
        backgroundColor: '#FFFFFF',
        borderTopWidth: 0,
        elevation: 8,
        shadowOpacity: 0.1,
        shadowRadius: 8,
        height: 60,
        paddingBottom: 5,
      },
      headerShown: false,
      tabBarLabelStyle: {
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 5,
      },
    })}
  >
    <Tab.Screen 
      name="Home" 
      component={ServiceFlowStack} 
      options={{ title: 'Home' }}
    />
    <Tab.Screen 
      name="Booking" 
      component={BookingScreen} 
      options={{ title: 'Bookings' }}
    />
    <Tab.Screen 
      name="History" 
      component={HistoryScreen} 
      options={{ title: 'History' }}
    />
    <Tab.Screen 
      name="Profile" 
      component={ProfileStack} 
      options={{ title: 'Profile' }}
    />
  </Tab.Navigator>
);

// Main App Navigator
const AppStack = () => (
  <Stack.Navigator 
    screenOptions={{ 
      headerShown: false,
      animation: 'fade',
    }}
  >
    <Stack.Screen name="Logo" component={LogoScreen} />
    <Stack.Group screenOptions={{ animation: 'slide_from_right' }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </Stack.Group>
    <Stack.Screen 
      name="Main" 
      component={MainTabNavigator}
      options={{ gestureEnabled: false }}
    />
  </Stack.Navigator>
);

export default function App() {
  return (
    <AuthProvider>
      <BookingProvider>
        <NavigationContainer>
          <AppStack />
        </NavigationContainer>
      </BookingProvider>
    </AuthProvider>
  );
}