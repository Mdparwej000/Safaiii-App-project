import React, { createContext, useState, useEffect } from 'react';

export const BookingContext = createContext();

export const BookingProvider = ({ children }) => {
  const [bookings, setBookings] = useState([]);

  const generateOTP = () => Math.floor(1000 + Math.random() * 9000);

  const addBooking = (booking) => {
    const newBooking = {
      ...booking,
      id: Date.now(),
      otp: generateOTP(),
      status: 'upcoming',  // Only set status once here
      timer: booking.duration * 60,  // Convert minutes to seconds
      locked: true
    };
    setBookings(prev => [...prev, newBooking]);
  };

  const cancelBooking = (id) => {
    setBookings(prev => prev.map(b => 
      b.id === id ? { ...b, status: 'cancelled', locked: false } : b
    ));
  };

  const completeBooking = (id) => {
    setBookings(prev => prev.map(b => 
      b.id === id ? { ...b, status: 'completed', locked: false } : b
    ));
  };

  const updateBooking = (id, updates) => {
    setBookings(prev => prev.map(b => 
      b.id === id ? {...b, ...updates} : b
    ));
  };

  // Timer effect
  useEffect(() => {
    const interval = setInterval(() => {
      setBookings(prev => prev.map(b => {
        if (b.status === 'in-progress' && b.timer > 0) {
          const newTime = b.timer - 1;
          if (newTime === 0) completeBooking(b.id);
          return {...b, timer: newTime};
        }
        return b;
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <BookingContext.Provider value={{ 
      bookings, 
      addBooking, 
      cancelBooking, 
      completeBooking, 
      updateBooking 
    }}>
      {children}
    </BookingContext.Provider>
  );
};