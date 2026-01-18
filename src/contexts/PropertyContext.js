import React, { createContext, useContext, useState } from 'react';

const PropertyContext = createContext();

export const useProperty = () => {
  const context = useContext(PropertyContext);
  if (!context) {
    throw new Error('useProperty must be used within a PropertyProvider');
  }
  return context;
};

export const PropertyProvider = ({ children }) => {
  const [propertyData, setPropertyData] = useState({
    // Location
    state: '',
    city: '',
    locality: '',
    
    // Property Details
    propertyType: '',
    bhk: '',
    size: '',
    yearBuilt: '',
    currentValue: '',
    
    // Additional Features
    parking: '',
    nearbySchools: '',
    nearbyHospitals: '',
    nearbyMetro: '',
    furnished: '',
    
    // GenAI specific
    timeframe: '1Y'
  });

  const updatePropertyData = (newData) => {
    setPropertyData(prev => ({
      ...prev,
      ...newData
    }));
  };

  const clearPropertyData = () => {
    setPropertyData({
      state: '',
      city: '',
      locality: '',
      propertyType: '',
      bhk: '',
      size: '',
      yearBuilt: '',
      currentValue: '',
      parking: '',
      nearbySchools: '',
      nearbyHospitals: '',
      nearbyMetro: '',
      furnished: '',
      timeframe: '1Y'
    });
  };

  const isFormValid = () => {
    return propertyData.state && propertyData.city && propertyData.propertyType && 
           propertyData.bhk && propertyData.size && propertyData.yearBuilt;
  };

  return (
    <PropertyContext.Provider value={{
      propertyData,
      updatePropertyData,
      clearPropertyData,
      isFormValid
    }}>
      {children}
    </PropertyContext.Provider>
  );
};
