// src/context/AuthContext.js
import React, { createContext, useState,useContext } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

    const login = (userData) => {
      const completeUser = {
        ...userData,
        isProvider: false,
        providerDetails: null,
        avatar: userData.avatar || null
      };
      setUser(completeUser);
      setIsAuthenticated(true);
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
  };

  const updateUser = (updatedData) => {
    setUser(prev => ({
      ...prev,
      ...updatedData,
      providerDetails: {
        ...prev?.providerDetails,
        ...updatedData?.providerDetails
      }
    }));
  };

  const registerProvider = (providerData) => {
    setUser(prev => ({
      ...prev,
      isProvider: true,
      providerDetails: {
        companyName: providerData.companyName,
        serviceTypes: providerData.serviceTypes,
        serviceAreas: providerData.serviceAreas,
        certification: providerData.certification,
        activeBookings: 0,
        totalEarnings: 0,
        rating: 4.5,
        memberSince: new Date().toISOString().split('T')[0]
      }
    }));
    return true;
  };

  return (
    <AuthContext.Provider 
      value={{ 
        isAuthenticated,
        user,
        login,
        logout,
        updateUser,
        registerProvider
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
