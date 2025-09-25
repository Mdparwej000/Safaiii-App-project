// components/ServiceCard.js
import React from 'react';
import { Box, Button, Text } from 'native-base';

const ServiceCard = ({ name, price, duration, onPress }) => {
  return (
    <Box bg="white" p={4} borderRadius={8} mb={4} shadow={2}>
      <Text fontSize="lg" fontWeight="bold" mb={2}>
        {name}
      </Text>
      <Text>Price: ${price}</Text>
      <Text>Duration: {duration}</Text>
      <Button mt={4} onPress={onPress}>
        Book Now
      </Button>
    </Box>
  );
};

export default ServiceCard;