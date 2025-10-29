// src/navigation/BookingStack.js
import { createStackNavigator } from '@react-navigation/stack';
import BookingScreen from '../screens/BookingScreen';
import BookingDetailsScreen from '../screens/BookingDetailsScreen';

const Stack = createStackNavigator();

const BookingStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="BookingMain" component={BookingScreen} />
    <Stack.Screen name="BookingDetails" component={BookingDetailsScreen} />
  </Stack.Navigator>
);

export default BookingStack;
