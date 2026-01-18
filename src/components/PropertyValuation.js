import React, { useState } from 'react';
import { Home, MapPin, Building, Heart, Calculator } from 'lucide-react';
import { useProperty } from '../contexts/PropertyContext';
import { useTheme } from '../contexts/ThemeContext';

const PropertyValuation = () => {
  const { propertyData, updatePropertyData, isFormValid } = useProperty();
  const { isDark } = useTheme();
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const states = [
    'Maharashtra', 'Tamil Nadu', 'Gujarat', 'Punjab', 'Rajasthan', 
    'Telangana', 'Odisha', 'Haryana', 'Karnataka', 'Uttar Pradesh'
  ];

  const cities = {
    'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Thane'],
    'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem'],
    'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'],
    'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala'],
    'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota'],
    'Telangana': ['Hyderabad', 'Warangal', 'Karimnagar', 'Nizamabad'],
    'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Brahmapur'],
    'Haryana': ['Gurgaon', 'Faridabad', 'Panipat', 'Hisar'],
    'Karnataka': ['Bangalore', 'Mysore', 'Hubli', 'Mangalore'],
    'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Varanasi', 'Agra']
  };

  const propertyTypes = ['Apartment', 'Independent House', 'Villa', 'Penthouse', 'Studio'];
  const bhkOptions = ['1', '2', '3', '4', '5', '6+'];
  const parkingOptions = ['None', '1 Car', '2 Cars', '3+ Cars'];


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    updatePropertyData({ [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call to your ML model
    setTimeout(() => {
      const mockPrediction = {
        estimatedPrice: Math.floor(Math.random() * 500) + 100,
        pricePerSqFt: (Math.random() * 0.2 + 0.05).toFixed(2),
        confidence: Math.floor(Math.random() * 20) + 80,
        marketTrend: Math.random() > 0.5 ? 'Rising' : 'Stable',
        factors: [
          'Location premium in selected area',
          'Property type demand in market',
          'Recent comparable sales',
          'Infrastructure development nearby'
        ]
      };
      setPrediction(mockPrediction);
      setLoading(false);
    }, 2000);
  };



  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-white mb-4 tracking-tight">
          AI Property Valuation
        </h1>
        <p className="text-xl text-gray-300">
          Get accurate property valuations using our advanced machine learning models
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Form Section */}
        <div className="bg-gray-900/70 backdrop-blur rounded-xl p-6 border border-gray-800">
          <h2 className="text-2xl font-semibold text-white mb-6 flex items-center">
            <Home className="w-6 h-6 mr-2 text-primary-400" />
            Property Details
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Location */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-white flex items-center">
                <MapPin className="w-5 h-5 mr-2 text-primary-400" />
                Location
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    State *
                  </label>
                  <select
                    name="state"
                    value={propertyData.state}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-md focus:outline-none focus:ring-2 focus:ring-primary-600"
                    required
                  >
                    <option value="">Select State</option>
                    {states.map(state => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    City *
                  </label>
                  <select
                    name="city"
                    value={propertyData.city}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-md focus:outline-none focus:ring-2 focus:ring-primary-600"
                    required
                    disabled={!propertyData.state}
                  >
                    <option value="">Select City</option>
                    {propertyData.state && cities[propertyData.state]?.map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Locality
                </label>
                <input
                  type="text"
                  name="locality"
                  value={propertyData.locality}
                  onChange={handleInputChange}
                  placeholder="Enter locality name"
                  className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-md focus:outline-none focus:ring-2 focus:ring-primary-600"
                />
              </div>
            </div>

            {/* Property Specifications */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-white flex items-center">
                <Building className="w-5 h-5 mr-2 text-primary-400" />
                Property Specifications
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Property Type *
                  </label>
                  <select
                    name="propertyType"
                    value={propertyData.propertyType}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-md focus:outline-none focus:ring-2 focus:ring-primary-600"
                    required
                  >
                    <option value="">Select Type</option>
                    {propertyTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    BHK *
                  </label>
                  <select
                    name="bhk"
                    value={propertyData.bhk}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-md focus:outline-none focus:ring-2 focus:ring-primary-600"
                    required
                  >
                    <option value="">Select BHK</option>
                    {bhkOptions.map(bhk => (
                      <option key={bhk} value={bhk}>{bhk}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Size (sq ft) *
                  </label>
                  <input
                    type="number"
                    name="size"
                    value={propertyData.size}
                    onChange={handleInputChange}
                    placeholder="e.g., 1500"
                    className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-md focus:outline-none focus:ring-2 focus:ring-primary-600"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Additional Features */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-white flex items-center">
                <Heart className="w-5 h-5 mr-2 text-primary-400" />
                Additional Features
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Year Built *
                  </label>
                  <input
                    type="number"
                    name="yearBuilt"
                    value={propertyData.yearBuilt}
                    onChange={handleInputChange}
                    placeholder="e.g., 2010"
                    min="1950"
                    max="2025"
                    className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-md focus:outline-none focus:ring-2 focus:ring-primary-600"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Parking
                  </label>
                  <select
                    name="parking"
                    value={propertyData.parking}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-md focus:outline-none focus:ring-2 focus:ring-primary-600"
                  >
                    <option value="">Select Parking</option>
                    {parkingOptions.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Nearby Schools
                  </label>
                  <input
                    type="number"
                    name="nearbySchools"
                    value={propertyData.nearbySchools}
                    onChange={handleInputChange}
                    placeholder="Number of schools"
                    className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-md focus:outline-none focus:ring-2 focus:ring-primary-600"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Nearby Hospitals
                  </label>
                  <input
                    type="number"
                    name="nearbyHospitals"
                    value={propertyData.nearbyHospitals}
                    onChange={handleInputChange}
                    placeholder="Number of hospitals"
                    className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-md focus:outline-none focus:ring-2 focus:ring-primary-600"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={!isFormValid() || loading}
              className={`w-full py-3 px-6 rounded-lg font-semibold text-white transition-colors shadow-lg ${
                isFormValid() && !loading
                  ? 'bg-primary-600 hover:bg-primary-700 shadow-primary-900/30 ring-1 ring-primary-400/40'
                  : 'bg-gray-600 cursor-not-allowed'
              }`}
            >
              {loading ? 'Analyzing...' : 'Get AI Valuation'}
            </button>
          </form>
        </div>

        {/* Results Section */}
        <div className="space-y-6">
          {loading && (
            <div className="bg-gray-900/70 backdrop-blur rounded-xl p-8 text-center border border-gray-800">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                AI Analysis in Progress
              </h3>
              <p className="text-gray-600">
                Our machine learning model is analyzing your property details...
              </p>
            </div>
          )}

          {prediction && !loading && (
            <div className="bg-gray-900/70 backdrop-blur rounded-xl p-6 border border-gray-800">
              <h2 className="text-2xl font-semibold text-white mb-6 text-center">
                AI Valuation Results
              </h2>
              
              <div className="space-y-6">
                {/* Price Estimate */}
                <div className="text-center p-6 bg-gradient-to-r from-primary-900/20 to-black rounded-lg border border-gray-800">
                  <h3 className="text-lg font-medium text-gray-300 mb-2">
                    Estimated Property Value
                  </h3>
                  <div className="text-4xl font-bold text-primary-400 mb-2">
                    ₹{prediction.estimatedPrice} Lakhs
                  </div>
                  <p className="text-gray-300">
                    Price per sq ft: ₹{prediction.pricePerSqFt} Lakhs
                  </p>
                </div>

                {/* Confidence & Market Trend */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-black rounded-lg border border-gray-800">
                    <div className="text-2xl font-bold text-white mb-1">
                      {prediction.confidence}%
                    </div>
                    <div className="text-sm text-gray-400">Confidence Score</div>
                  </div>
                  <div className="text-center p-4 bg-black rounded-lg border border-gray-800">
                    <div className="text-2xl font-bold text-white mb-1">
                      {prediction.marketTrend}
                    </div>
                    <div className="text-sm text-gray-400">Market Trend</div>
                  </div>
                </div>

                {/* Key Factors */}
                <div>
                  <h4 className="text-lg font-medium text-white mb-3">
                    Key Factors Influencing Value
                  </h4>
                  <ul className="space-y-2">
                    {prediction.factors.map((factor, index) => (
                      <li key={index} className="flex items-start">
                        <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        <span className="text-gray-300">{factor}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Disclaimer */}
                <div className="p-4 bg-yellow-900/20 border border-yellow-800/40 rounded-lg">
                  <p className="text-sm text-yellow-300">
                    <strong>Disclaimer:</strong> This is an AI-generated estimate based on available data. 
                    For professional valuation services, please consult with a certified real estate appraiser.
                  </p>
                </div>
              </div>
            </div>
          )}

          {!prediction && !loading && (
            <div className="bg-gray-900/70 backdrop-blur rounded-xl p-8 text-center border border-gray-800">
              <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calculator className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">
                Ready for Valuation
              </h3>
              <p className="text-gray-400">
                Fill out the property details form to get your AI-powered valuation estimate.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertyValuation;
