import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, TimeScale, Filler } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { TrendingUp, TrendingDown, Shield, PieChart, Calendar, Lightbulb, BarChart3, Activity, Target, AlertTriangle, CheckCircle, Info, Clock, ArrowUp, ArrowDown, Minus, ThumbsUp, RefreshCw, Calculator } from 'lucide-react';
import { useProperty } from '../contexts/PropertyContext';
import 'chartjs-adapter-date-fns';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  TimeScale,
  Filler
);

const PriceTrends = () => {
  const { propertyData, updatePropertyData } = useProperty();
  
  const [formData, setFormData] = useState({
    city: '',
    state: '',
    bhk: '',
    sizeInSqft: '',
    propertyType: '',
    locality: '',
    predictionMonths: '12',
    models: 'sma,regression'
  });
  
  const [hasDataFromContext, setHasDataFromContext] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);

  const chartRef = useRef();
  const accuracyChartRef = useRef();
  
  // Sync data from PropertyContext when component loads or context changes
  useEffect(() => {
    if (propertyData && (propertyData.city || propertyData.state || propertyData.bhk || propertyData.size)) {
      const syncedData = {
        city: propertyData.city || '',
        state: propertyData.state || '',
        bhk: propertyData.bhk ? propertyData.bhk.toString() : '',
        sizeInSqft: propertyData.size ? propertyData.size.toString() : '',
        propertyType: propertyData.propertyType || '',
        locality: propertyData.locality || '',
        predictionMonths: formData.predictionMonths, // Keep existing prediction settings
        models: formData.models // Keep existing model settings
      };
      
      setFormData(syncedData);
      setHasDataFromContext(true);
    }
  }, [propertyData, formData.predictionMonths, formData.models]);

  const cityStateMap = {
    'Mumbai': 'Maharashtra',
    'Pune': 'Maharashtra',
    'Delhi': 'Delhi',
    'Bangalore': 'Karnataka',
    'Hyderabad': 'Telangana',
    'Chennai': 'Tamil Nadu',
    'Gurugram': 'Haryana',
    'Noida': 'Uttar Pradesh'
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = { ...prev, [name]: value };
      
      // Auto-select state based on city
      if (name === 'city' && cityStateMap[value]) {
        newData.state = cityStateMap[value];
      }
      
      // Sync relevant data back to PropertyContext
      const contextUpdate = {};
      if (name === 'city') contextUpdate.city = value;
      if (name === 'state') contextUpdate.state = value;
      if (name === 'bhk') contextUpdate.bhk = value;
      if (name === 'sizeInSqft') contextUpdate.size = value;
      if (name === 'propertyType') contextUpdate.propertyType = value;
      if (name === 'locality') contextUpdate.locality = value;
      
      // Auto-select state in context too
      if (name === 'city' && cityStateMap[value]) {
        contextUpdate.state = cityStateMap[value];
      }
      
      if (Object.keys(contextUpdate).length > 0) {
        updatePropertyData(contextUpdate);
      }
      
      return newData;
    });
  };

  const simulateProgressBar = () => {
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.random() * 15;
      if (currentProgress > 95) currentProgress = 95;
      setProgress(currentProgress);
      
      if (!isAnalyzing) {
        setProgress(100);
        clearInterval(interval);
      }
    }, 300);
    
    return interval;
  };

  const generateSimulatedData = async (propertyData, options) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2500));

    const basePrices = {
      'Mumbai': 80, 'Delhi': 65, 'Bangalore': 55, 'Hyderabad': 45,
      'Chennai': 40, 'Pune': 50, 'Gurugram': 70, 'Noida': 35
    };

    const basePrice = basePrices[propertyData.city] || 40;
    const bhkMultiplier = propertyData.bhk * 15;
    const sizeMultiplier = (propertyData.sizeInSqft / 1000) * 20;
    const currentPrice = Math.round((basePrice + bhkMultiplier + sizeMultiplier) * 100) / 100;

    // Generate historical data
    const historicalData = [];
    const baseDate = new Date();
    baseDate.setMonth(baseDate.getMonth() - 24);

    for (let i = 0; i < 24; i++) {
      const date = new Date(baseDate);
      date.setMonth(date.getMonth() + i);
      
      const trend = (currentPrice * 0.8) + ((currentPrice * 0.4) * (i / 24));
      const seasonal = Math.sin((i / 12) * 2 * Math.PI) * (currentPrice * 0.05);
      const noise = (Math.random() - 0.5) * (currentPrice * 0.1);
      
      const price = Math.max(trend + seasonal + noise, currentPrice * 0.5);
      
      historicalData.push({
        date: date.toISOString().slice(0, 10),
        price: Math.round(price * 100) / 100
      });
    }

    // Generate predictions
    const predictions = [];
    const growthRate = (Math.random() - 0.3) * 0.02;

    for (let i = 1; i <= options.predictionMonths; i++) {
      const futurePrice = currentPrice * Math.pow(1 + growthRate, i);
      const confidence = 0.15;
      
      predictions.push({
        month: i,
        value: Math.round(futurePrice * 100) / 100,
        confidence_lower: Math.round(futurePrice * (1 - confidence) * 100) / 100,
        confidence_upper: Math.round(futurePrice * (1 + confidence) * 100) / 100,
        date: new Date(Date.now() + i * 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
      });
    }

    const trends = ['increasing', 'stable', 'decreasing'];
    const directions = ['bullish', 'neutral', 'bearish'];
    const risks = ['low', 'medium', 'high'];
    const phases = ['bull_market', 'stable_market', 'transitional_market'];

    return {
      success: true,
      simulated: true,
      data: {
        historical: historicalData,
        predictions: {
          sma: { predictions: predictions },
          ensemble: { predictions: predictions }
        },
        ensemble: {
          predictions: predictions,
          weights: { sma: 0.4, regression: 0.6 },
          consensus: { agreement_score: 0.75, consensus_strength: 'strong' }
        },
        insights: {
          current_trend: trends[Math.floor(Math.random() * trends.length)],
          price_direction: directions[Math.floor(Math.random() * directions.length)],
          volatility: 0.08 + Math.random() * 0.12,
          market_phase: phases[Math.floor(Math.random() * phases.length)],
          risk_assessment: {
            level: risks[Math.floor(Math.random() * risks.length)],
            score: Math.random(),
            factors: ['Market volatility within normal range'],
            recommendations: ['Regular monitoring recommended']
          },
          investment_timing: {
            recommendation: ['good_buy', 'wait', 'neutral'][Math.floor(Math.random() * 3)],
            reasoning: ['Market conditions favorable'],
            confidence: 0.7,
            market_phase: 'stable_market'
          },
          recommendations: [
            {
              type: 'investment',
              priority: 'high',
              action: 'consider_buying',
              reason: 'Favorable market conditions with growth potential'
            },
            {
              type: 'timing',
              priority: 'medium',
              action: 'monitor_trends',
              reason: 'Regular monitoring recommended for optimal timing'
            }
          ],
          seasonal_patterns: {
            detected: Math.random() > 0.5,
            period: 12,
            strength: Math.random(),
            pattern: 'spring_peak'
          }
        },
        visualization: {
          chartData: {
            historical: historicalData,
            ensemble_predictions: predictions
          },
          summary: {
            current_price: currentPrice,
            projected_price: predictions[predictions.length - 1].value,
            total_change_percent: ((predictions[predictions.length - 1].value - currentPrice) / currentPrice) * 100,
            trend_summary: 'Moderate growth expected'
          }
        }
      }
    };
  };

  const analyzeTrends = async () => {
    if (isAnalyzing) return;

    setIsAnalyzing(true);
    setError(null);
    setAnalysisData(null);
    setProgress(0);

    const progressInterval = simulateProgressBar();

    try {
      const options = {
        predictionMonths: parseInt(formData.predictionMonths),
        includeModels: formData.models.split(','),
        visualizationType: 'comprehensive'
      };

      const result = await generateSimulatedData(formData, options);

      if (result.success) {
        setAnalysisData(result.data);
      } else {
        setError(result.error || 'Analysis failed');
      }
    } catch (error) {
      console.error('Analysis error:', error);
      setError('Unable to analyze price trends. Please try again.');
    } finally {
      clearInterval(progressInterval);
      setProgress(100);
      setTimeout(() => {
        setIsAnalyzing(false);
        setProgress(0);
      }, 500);
    }
  };

  const formatTrendText = (trend) => {
    const trendMap = {
      'strongly_increasing': 'Strong Up',
      'increasing': 'Increasing',
      'stable': 'Stable',
      'decreasing': 'Decreasing',
      'strongly_decreasing': 'Strong Down'
    };
    return trendMap[trend] || trend;
  };

  const formatDirectionText = (direction) => {
    const directionMap = {
      'strongly_bullish': 'Very Bullish',
      'bullish': 'Bullish',
      'neutral': 'Neutral',
      'bearish': 'Bearish',
      'strongly_bearish': 'Very Bearish'
    };
    return directionMap[direction] || direction;
  };

  const formatPhaseText = (phase) => {
    const phaseMap = {
      'bull_market': 'Bull Market',
      'bear_market': 'Bear Market',
      'stable_market': 'Stable',
      'volatile_market': 'Volatile',
      'transitional_market': 'Transitional'
    };
    return phaseMap[phase] || phase;
  };

  const formatTimingText = (timing) => {
    const timingMap = {
      'excellent_buy': 'Excellent Time to Buy',
      'good_buy': 'Good Time to Buy',
      'neutral': 'Neutral Timing',
      'wait': 'Wait for Better Timing',
      'consider_selling': 'Consider Selling'
    };
    return timingMap[timing] || timing;
  };

  const getTimingIcon = (timing) => {
    const iconMap = {
      'excellent_buy': ThumbsUp,
      'good_buy': ArrowUp,
      'neutral': Minus,
      'wait': Clock,
      'consider_selling': ArrowDown
    };
    return iconMap[timing] || Info;
  };

  const getPriorityIcon = (priority) => {
    const iconMap = {
      'high': AlertTriangle,
      'medium': Info,
      'low': CheckCircle
    };
    return iconMap[priority] || Info;
  };

  const getPriorityColor = (priority) => {
    const colorMap = {
      'high': 'text-red-400',
      'medium': 'text-yellow-400',
      'low': 'text-green-400'
    };
    return colorMap[priority] || 'text-blue-400';
  };

  const createChartData = () => {
    if (!analysisData) return null;

    const { historical, ensemble_predictions } = analysisData.visualization.chartData;

    const historicalData = historical.map(d => ({
      x: new Date(d.date),
      y: d.price
    }));

    const predictionData = ensemble_predictions.map(d => ({
      x: new Date(d.date),
      y: d.value
    }));

    const confidenceUpper = ensemble_predictions.map(d => ({
      x: new Date(d.date),
      y: d.confidence_upper
    }));

    const confidenceLower = ensemble_predictions.map(d => ({
      x: new Date(d.date),
      y: d.confidence_lower
    }));

    return {
      datasets: [
        {
          label: 'Historical Prices',
          data: historicalData,
          borderColor: '#3B82F6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          fill: false,
          tension: 0.4,
          pointRadius: 3,
          pointHoverRadius: 6
        },
        {
          label: 'Forecast',
          data: predictionData,
          borderColor: '#EF4444',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          borderDash: [5, 5],
          fill: false,
          tension: 0.4,
          pointRadius: 3,
          pointHoverRadius: 6
        },
        {
          label: 'Confidence Band Upper',
          data: confidenceUpper,
          borderColor: 'transparent',
          backgroundColor: 'rgba(239, 68, 68, 0.2)',
          fill: '+1',
          pointRadius: 0
        },
        {
          label: 'Confidence Band Lower',
          data: confidenceLower,
          borderColor: 'transparent',
          backgroundColor: 'transparent',
          fill: false,
          pointRadius: 0
        }
      ]
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: {
        display: true,
        text: 'Property Price Trend Analysis',
        color: '#E5E7EB',
        font: { size: 16, weight: 'bold' }
      },
      legend: {
        position: 'top',
        labels: {
          color: '#E5E7EB',
          filter: (legendItem) => legendItem.text !== 'Confidence Band Lower'
        }
      }
    },
    scales: {
      x: {
        type: 'time',
        time: {
          unit: 'month',
          displayFormats: {
            month: 'MMM yyyy'
          }
        },
        title: {
          display: true,
          text: 'Date',
          color: '#E5E7EB'
        },
        ticks: {
          color: '#9CA3AF'
        },
        grid: {
          color: 'rgba(156, 163, 175, 0.1)'
        }
      },
      y: {
        title: {
          display: true,
          text: 'Price (₹ Lakhs)',
          color: '#E5E7EB'
        },
        ticks: {
          color: '#9CA3AF'
        },
        grid: {
          color: 'rgba(156, 163, 175, 0.1)'
        },
        beginAtZero: false
      }
    },
    interaction: {
      intersect: false,
      mode: 'index'
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="max-w-7xl mx-auto px-4 py-8">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            <TrendingUp className="inline-block w-8 h-8 mr-2 text-blue-400" />
            Real Estate Price Trend Analysis
          </h1>
          <p className="text-gray-300 text-lg">
            Advanced AI-powered price forecasting with multiple models
          </p>
        </div>

        {/* Property Input Form */}
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-white flex items-center">
              <BarChart3 className="w-5 h-5 mr-2 text-blue-400" />
              Property Details for Trend Analysis
            </h3>
            <div className="flex items-center space-x-3">
              {hasDataFromContext && (
                <div className="flex items-center bg-green-900/30 text-green-400 px-3 py-1 rounded-lg text-sm">
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Data synced from other sections
                </div>
              )}
              <button
                onClick={() => {
                  // Force refresh from context
                  if (propertyData && (propertyData.city || propertyData.state || propertyData.bhk || propertyData.size)) {
                    const syncedData = {
                      city: propertyData.city || '',
                      state: propertyData.state || '',
                      bhk: propertyData.bhk ? propertyData.bhk.toString() : '',
                      sizeInSqft: propertyData.size ? propertyData.size.toString() : '',
                      propertyType: propertyData.propertyType || '',
                      locality: propertyData.locality || '',
                      predictionMonths: formData.predictionMonths,
                      models: formData.models
                    };
                    setFormData(syncedData);
                    setHasDataFromContext(true);
                  }
                }}
                className="flex items-center bg-blue-900/30 hover:bg-blue-800/40 text-blue-400 px-3 py-1 rounded-lg text-sm transition-colors"
                title="Refresh data from other sections"
              >
                <RefreshCw className="w-4 h-4 mr-1" />
                Sync Data
              </button>
            </div>
          </div>
          
          {/* Informational Banner for Empty Form */}
          {!hasDataFromContext && !formData.city && !formData.bhk && (
            <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4 mb-6">
              <div className="flex items-start">
                <Info className="w-5 h-5 text-blue-400 mr-3 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="text-blue-300 font-semibold mb-1">Quick Start Options</h4>
                  <p className="text-blue-200 text-sm mb-3">
                    You can either fill out the form below manually, or use data from other sections:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      to="/valuation"
                      className="inline-flex items-center bg-blue-700/30 hover:bg-blue-600/40 text-blue-300 px-3 py-1 rounded text-sm transition-colors"
                    >
                      <Calculator className="w-3 h-3 mr-1" />
                      Property Valuation
                    </Link>
                    <Link
                      to="/cma"
                      className="inline-flex items-center bg-blue-700/30 hover:bg-blue-600/40 text-blue-300 px-3 py-1 rounded text-sm transition-colors"
                    >
                      <BarChart3 className="w-3 h-3 mr-1" />
                      CMA Analysis
                    </Link>
                    <button
                      onClick={() => {
                        const sampleData = {
                          city: 'Mumbai',
                          state: 'Maharashtra',
                          bhk: '2',
                          sizeInSqft: '1200',
                          propertyType: 'apartment',
                          locality: 'Andheri West',
                          predictionMonths: formData.predictionMonths,
                          models: formData.models
                        };
                        setFormData(sampleData);
                        // Also update context with sample data
                        updatePropertyData({
                          city: 'Mumbai',
                          state: 'Maharashtra',
                          bhk: '2',
                          size: '1200',
                          propertyType: 'apartment',
                          locality: 'Andheri West'
                        });
                        setHasDataFromContext(false); // This is manual data, not from context
                      }}
                      className="inline-flex items-center bg-green-700/30 hover:bg-green-600/40 text-green-300 px-3 py-1 rounded text-sm transition-colors"
                    >
                      <Target className="w-3 h-3 mr-1" />
                      Use Sample Data
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">City *</label>
              <select
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="Mumbai">Mumbai</option>
                <option value="Delhi">Delhi</option>
                <option value="Bangalore">Bangalore</option>
                <option value="Hyderabad">Hyderabad</option>
                <option value="Chennai">Chennai</option>
                <option value="Pune">Pune</option>
                <option value="Gurugram">Gurugram</option>
                <option value="Noida">Noida</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">State</label>
              <select
                name="state"
                value={formData.state}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Maharashtra">Maharashtra</option>
                <option value="Delhi">Delhi</option>
                <option value="Karnataka">Karnataka</option>
                <option value="Telangana">Telangana</option>
                <option value="Tamil Nadu">Tamil Nadu</option>
                <option value="Haryana">Haryana</option>
                <option value="Uttar Pradesh">Uttar Pradesh</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">BHK *</label>
              <select
                name="bhk"
                value={formData.bhk}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="1">1 BHK</option>
                <option value="2">2 BHK</option>
                <option value="3">3 BHK</option>
                <option value="4">4 BHK</option>
                <option value="5">5+ BHK</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Size (sq ft) *</label>
              <input
                type="number"
                name="sizeInSqft"
                value={formData.sizeInSqft}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., 1200"
                min="200"
                max="10000"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Property Type</label>
              <select
                name="propertyType"
                value={formData.propertyType}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="apartment">Apartment</option>
                <option value="house">House</option>
                <option value="villa">Villa</option>
                <option value="penthouse">Penthouse</option>
                <option value="studio">Studio</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Locality</label>
              <input
                type="text"
                name="locality"
                value={formData.locality}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., Andheri West"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Forecast Horizon</label>
              <select
                name="predictionMonths"
                value={formData.predictionMonths}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="6">6 Months</option>
                <option value="12">12 Months</option>
                <option value="18">18 Months</option>
                <option value="24">24 Months</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Analysis Models</label>
              <select
                name="models"
                value={formData.models}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="sma">Quick (SMA)</option>
                <option value="sma,regression">Standard (SMA + Regression)</option>
                <option value="sma,arima,regression">Advanced (SMA + ARIMA + Regression)</option>
                <option value="sma,arima,sarima,regression">Comprehensive (All Models)</option>
              </select>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={analyzeTrends}
              disabled={isAnalyzing}
              className="w-full md:w-auto px-8 py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-600 text-white font-semibold rounded-lg transition-all shadow-[0_0_25px_rgba(249,115,22,0.35)] hover:shadow-[0_0_40px_rgba(249,115,22,0.55)] flex items-center justify-center"
            >
              {isAnalyzing ? (
                <>
                  <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                  Analyzing...
                </>
              ) : (
                <>
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Analyze Trends
                </>
              )}
            </button>
          </div>
        </div>

        {/* Loading State */}
        {isAnalyzing && (
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 p-8 mb-8 text-center">
            <div className="animate-spin w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <h4 className="text-xl font-semibold text-white mb-2">Analyzing Price Trends...</h4>
            <p className="text-gray-300 mb-4">Processing multiple forecasting models</p>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-900/50 backdrop-blur-sm rounded-xl border border-red-700/50 p-6 mb-8">
            <div className="flex items-center">
              <AlertTriangle className="w-6 h-6 text-red-400 mr-3" />
              <div>
                <h4 className="text-lg font-semibold text-red-300">Analysis Failed</h4>
                <p className="text-red-200">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Results Section */}
        {analysisData && (
          <div className="space-y-8">
            
            {/* Demo Notice */}
            {analysisData.simulated && (
              <div className="bg-blue-900/50 backdrop-blur-sm rounded-xl border border-blue-700/50 p-4">
                <div className="flex items-center">
                  <Info className="w-5 h-5 text-blue-400 mr-2" />
                  <div>
                    <strong className="text-blue-300">Demo Mode:</strong>
                    <span className="text-blue-200 ml-2">
                      This analysis uses simulated data for demonstration purposes. 
                      Connect to a real data source for actual market insights.
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-gradient-to-br from-blue-600/20 to-blue-800/20 backdrop-blur-sm rounded-xl border border-blue-700/50 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h6 className="text-sm font-medium text-blue-300 uppercase tracking-wider">Current Trend</h6>
                    <h3 className="text-2xl font-bold text-white mt-1">
                      {formatTrendText(analysisData.insights.current_trend)}
                    </h3>
                  </div>
                  <TrendingUp className="w-8 h-8 text-blue-400 opacity-75" />
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-600/20 to-green-800/20 backdrop-blur-sm rounded-xl border border-green-700/50 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h6 className="text-sm font-medium text-green-300 uppercase tracking-wider">Price Direction</h6>
                    <h3 className="text-2xl font-bold text-white mt-1">
                      {formatDirectionText(analysisData.insights.price_direction)}
                    </h3>
                  </div>
                  <ArrowUp className="w-8 h-8 text-green-400 opacity-75" />
                </div>
              </div>

              <div className="bg-gradient-to-br from-yellow-600/20 to-yellow-800/20 backdrop-blur-sm rounded-xl border border-yellow-700/50 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h6 className="text-sm font-medium text-yellow-300 uppercase tracking-wider">Risk Level</h6>
                    <h3 className="text-2xl font-bold text-white mt-1 capitalize">
                      {analysisData.insights.risk_assessment.level}
                    </h3>
                  </div>
                  <Shield className="w-8 h-8 text-yellow-400 opacity-75" />
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-600/20 to-purple-800/20 backdrop-blur-sm rounded-xl border border-purple-700/50 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h6 className="text-sm font-medium text-purple-300 uppercase tracking-wider">Market Phase</h6>
                    <h3 className="text-2xl font-bold text-white mt-1">
                      {formatPhaseText(analysisData.insights.market_phase)}
                    </h3>
                  </div>
                  <PieChart className="w-8 h-8 text-purple-400 opacity-75" />
                </div>
              </div>
            </div>

            {/* Chart Section */}
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 p-6">
              <h4 className="text-xl font-semibold text-white mb-6 flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-blue-400" />
                Price Trend Analysis
              </h4>
              <div style={{ height: '400px' }}>
                {createChartData() && (
                  <Line ref={chartRef} data={createChartData()} options={chartOptions} />
                )}
              </div>
            </div>

            {/* Investment Recommendations */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 p-6">
                  <h4 className="text-xl font-semibold text-white mb-6 flex items-center">
                    <Lightbulb className="w-5 h-5 mr-2 text-yellow-400" />
                    Investment Recommendations
                  </h4>
                  <div className="space-y-4">
                    {analysisData.insights.recommendations.map((rec, index) => {
                      const PriorityIcon = getPriorityIcon(rec.priority);
                      return (
                        <div key={index} className="bg-gray-700/30 rounded-lg p-4 border-l-4 border-blue-500">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center mb-2">
                                <PriorityIcon className={`w-4 h-4 mr-2 ${getPriorityColor(rec.priority)}`} />
                                <h6 className="font-semibold text-white">
                                  {rec.action.split('_').map(word => 
                                    word.charAt(0).toUpperCase() + word.slice(1)
                                  ).join(' ')}
                                </h6>
                                <span className={`ml-2 px-2 py-1 text-xs font-bold rounded ${
                                  rec.priority === 'high' ? 'bg-red-600' :
                                  rec.priority === 'medium' ? 'bg-yellow-600' : 'bg-green-600'
                                } text-white`}>
                                  {rec.priority.toUpperCase()}
                                </span>
                              </div>
                              <p className="text-gray-300">{rec.reason}</p>
                            </div>
                            <div className="text-right">
                              <span className="text-xs font-bold text-gray-400 uppercase">{rec.type}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 p-6">
                  <h4 className="text-xl font-semibold text-white mb-6 flex items-center">
                    <Calendar className="w-5 h-5 mr-2 text-green-400" />
                    Investment Timing
                  </h4>
                  {analysisData.insights.investment_timing && (
                    <div className="text-center">
                      <div className="mb-4">
                        {(() => {
                          const TimingIcon = getTimingIcon(analysisData.insights.investment_timing.recommendation);
                          return <TimingIcon className="w-12 h-12 mx-auto text-blue-400" />;
                        })()}
                      </div>
                      <h5 className="text-lg font-semibold text-white mb-3">
                        {formatTimingText(analysisData.insights.investment_timing.recommendation)}
                      </h5>
                      <div className="mb-3">
                        <div className="w-full bg-gray-700 rounded-full h-2">
                          <div 
                            className="bg-blue-500 h-2 rounded-full"
                            style={{ width: `${analysisData.insights.investment_timing.confidence * 100}%` }}
                          ></div>
                        </div>
                        <small className="text-gray-400">
                          Confidence: {(analysisData.insights.investment_timing.confidence * 100).toFixed(0)}%
                        </small>
                      </div>
                      <ul className="text-left space-y-1">
                        {analysisData.insights.investment_timing.reasoning.map((reason, index) => (
                          <li key={index} className="text-sm text-gray-300">• {reason}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Forecast Table */}
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 p-6">
              <h4 className="text-xl font-semibold text-white mb-6 flex items-center">
                <Activity className="w-5 h-5 mr-2 text-gray-400" />
                Detailed Price Forecast
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-700">
                      <th className="text-left py-3 px-4 text-gray-300 font-semibold">Month</th>
                      <th className="text-left py-3 px-4 text-gray-300 font-semibold">Date</th>
                      <th className="text-left py-3 px-4 text-gray-300 font-semibold">Predicted Price</th>
                      <th className="text-left py-3 px-4 text-gray-300 font-semibold">Confidence Range</th>
                      <th className="text-left py-3 px-4 text-gray-300 font-semibold">Change %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysisData.ensemble.predictions.slice(0, 12).map((pred, index) => {
                      const previousValue = index === 0 ? 
                        analysisData.visualization.summary.current_price : 
                        analysisData.ensemble.predictions[index - 1].value;
                      const changePercent = ((pred.value - previousValue) / previousValue) * 100;
                      
                      return (
                        <tr key={index} className="border-b border-gray-800 hover:bg-gray-700/20">
                          <td className="py-3 px-4 text-white font-semibold">{pred.month}</td>
                          <td className="py-3 px-4 text-gray-300">
                            {new Date(pred.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                          </td>
                          <td className="py-3 px-4 text-white">₹{pred.value.toFixed(2)} L</td>
                          <td className="py-3 px-4 text-gray-300">
                            ₹{pred.confidence_lower.toFixed(2)}L - ₹{pred.confidence_upper.toFixed(2)}L
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded text-sm font-semibold ${
                              changePercent >= 0 ? 'bg-green-600 text-green-100' : 'bg-red-600 text-red-100'
                            }`}>
                              {changePercent >= 0 ? '+' : ''}{changePercent.toFixed(1)}%
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PriceTrends;
