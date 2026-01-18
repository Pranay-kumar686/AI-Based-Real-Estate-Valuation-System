import React, { useState, useRef } from 'react';
import { BarChart3, TrendingUp, MapPin, Home, Calendar, DollarSign, Brain, Lightbulb, FileText, Target, TrendingDown } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { useProperty } from '../contexts/PropertyContext';
import { useTheme } from '../contexts/ThemeContext';

const CMAAnalysis = () => {
  const { propertyData, updatePropertyData, isFormValid } = useProperty();
  const { isDark } = useTheme();
  const [cmaReport, setCmaReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const reportRef = useRef(null);

  const propertyTypes = ['Apartment', 'Independent House', 'Villa', 'Penthouse', 'Studio'];
  const bhkOptions = ['1', '2', '3', '4', '5', '6+'];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    updatePropertyData({ [name]: value });
  };

  const generateCMAReport = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate AI analysis and report generation
    setTimeout(() => {
      const mockReport = {
        subjectProperty: {
          ...propertyData,
          estimatedValue: Math.floor(Math.random() * 500) + 200,
          pricePerSqFt: (Math.random() * 0.15 + 0.08).toFixed(2)
        },
        comparableProperties: [
          {
            id: 1,
            address: '123 Main Street, Same Locality',
            propertyType: propertyData.propertyType,
            bhk: propertyData.bhk,
            size: Math.floor(Math.random() * 500) + parseInt(propertyData.size) - 200,
            salePrice: Math.floor(Math.random() * 400) + 150,
            saleDate: '2024-01-15',
            pricePerSqFt: (Math.random() * 0.15 + 0.08).toFixed(2),
            adjustments: {
              size: Math.random() > 0.5 ? 15 : -10,
              condition: Math.random() > 0.5 ? 8 : -5,
              location: Math.random() > 0.5 ? 12 : -8
            }
          },
          {
            id: 2,
            address: '456 Oak Avenue, Nearby Area',
            propertyType: propertyData.propertyType,
            bhk: propertyData.bhk,
            size: Math.floor(Math.random() * 500) + parseInt(propertyData.size) - 100,
            salePrice: Math.floor(Math.random() * 400) + 180,
            saleDate: '2024-02-20',
            pricePerSqFt: (Math.random() * 0.15 + 0.08).toFixed(2),
            adjustments: {
              size: Math.random() > 0.5 ? 20 : -15,
              condition: Math.random() > 0.5 ? 10 : -8,
              location: Math.random() > 0.5 ? 15 : -12
            }
          },
          {
            id: 3,
            address: '789 Pine Road, Adjacent Locality',
            propertyType: propertyData.propertyType,
            bhk: propertyData.bhk,
            size: Math.floor(Math.random() * 500) + parseInt(propertyData.size) + 100,
            salePrice: Math.floor(Math.random() * 400) + 220,
            saleDate: '2024-03-10',
            pricePerSqFt: (Math.random() * 0.15 + 0.08).toFixed(2),
            adjustments: {
              size: Math.random() > 0.5 ? 25 : -20,
              condition: Math.random() > 0.5 ? 12 : -10,
              location: Math.random() > 0.5 ? 18 : -15
            }
          }
        ],
        marketAnalysis: {
          currentTrend: Math.random() > 0.5 ? 'Rising' : 'Stable',
          priceGrowth: (Math.random() * 15 + 5).toFixed(1),
          daysOnMarket: Math.floor(Math.random() * 30) + 15,
          inventoryLevel: Math.random() > 0.5 ? 'Low' : 'Moderate',
          buyerDemand: Math.random() > 0.5 ? 'High' : 'Moderate'
        },
        futureProjections: {
          sixMonths: {
            value: Math.floor(Math.random() * 600) + 250,
            growth: (Math.random() * 12 + 3).toFixed(1)
          },
          oneYear: {
            value: Math.floor(Math.random() * 700) + 300,
            growth: (Math.random() * 20 + 8).toFixed(1)
          },
          threeYears: {
            value: Math.floor(Math.random() * 900) + 400,
            growth: (Math.random() * 35 + 15).toFixed(1)
          }
        },
        aiInsights: {
          marketSentiment: Math.random() > 0.5 ? 'Positive' : 'Neutral',
          investmentPotential: Math.random() > 0.5 ? 'High' : 'Moderate',
          riskFactors: [
            'Potential interest rate fluctuations',
            'Local infrastructure development timeline',
            'Market saturation in property type',
            'Economic policy changes'
          ],
          opportunities: [
            'Growing demand in this locality',
            'Infrastructure projects planned nearby',
            'Limited inventory of similar properties',
            'Favorable demographic trends'
          ],
          recommendations: [
            'Consider holding for 2-3 years for optimal returns',
            'Monitor local development announcements',
            'Evaluate refinancing options if rates improve',
            'Consider property improvements to increase value'
          ]
        },
        reportMetadata: {
          generatedAt: new Date().toISOString(),
          confidence: Math.floor(Math.random() * 15) + 85,
          dataPoints: Math.floor(Math.random() * 1000) + 5000,
          lastUpdated: '2024-01-01'
        }
      };
      
      setCmaReport(mockReport);
      setLoading(false);
    }, 3000);
  };



  const renderOverview = () => (
    <div className="space-y-6">
      {/* Subject Property Summary */}
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
        <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center mr-3">
            <Home className="w-5 h-5 text-primary-600" />
          </div>
          Subject Property Analysis
        </h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <p className="text-sm text-gray-600 mb-1">Address</p>
            <p className="font-medium text-gray-900">{cmaReport.subjectProperty.address}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Estimated Value</p>
            <p className="text-2xl font-bold text-primary-600">
              ₹{cmaReport.subjectProperty.estimatedValue} Lakhs
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Price per Sq Ft</p>
            <p className="font-medium text-gray-900">
              ₹{cmaReport.subjectProperty.pricePerSqFt} Lakhs
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Property Type</p>
            <p className="font-medium text-gray-900">{cmaReport.subjectProperty.propertyType}</p>
          </div>
        </div>
      </div>

      {/* Market Summary */}
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
        <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          Market Summary
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="text-2xl font-bold text-green-600 mb-1">
              {cmaReport.marketAnalysis.currentTrend}
            </div>
            <div className="text-sm text-green-600">Market Trend</div>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="text-2xl font-bold text-blue-600 mb-1">
              {cmaReport.marketAnalysis.priceGrowth}%
            </div>
            <div className="text-sm text-blue-600">Annual Growth</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200">
            <div className="text-2xl font-bold text-purple-600 mb-1">
              {cmaReport.marketAnalysis.daysOnMarket}
            </div>
            <div className="text-sm text-purple-600">Avg Days on Market</div>
          </div>
        </div>
      </div>

      {/* AI Insights Summary */}
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
        <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
            <Brain className="w-5 h-5 text-purple-600" />
          </div>
          AI-Generated Insights
        </h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Market Sentiment</h4>
            <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
              cmaReport.aiInsights.marketSentiment === 'Positive' 
                ? 'bg-green-100 text-green-800' 
                : 'bg-yellow-100 text-yellow-800'
            }`}>
              {cmaReport.aiInsights.marketSentiment}
            </div>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Investment Potential</h4>
            <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
              cmaReport.aiInsights.investmentPotential === 'High' 
                ? 'bg-blue-100 text-blue-800' 
                : 'bg-orange-100 text-orange-800'
            }`}>
              {cmaReport.aiInsights.investmentPotential}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderComparables = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
        <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
            <BarChart3 className="w-5 h-5 text-blue-600" />
          </div>
          Comparable Properties Analysis
        </h3>
        <div className="space-y-4">
          {cmaReport.comparableProperties.map((comp) => (
            <div key={comp.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
              <div className="grid md:grid-cols-4 gap-4 items-center">
                <div>
                  <p className="font-medium text-gray-900">{comp.address}</p>
                  <p className="text-sm text-gray-600">{comp.saleDate}</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-gray-900">₹{comp.salePrice}L</p>
                  <p className="text-sm text-gray-600">₹{comp.pricePerSqFt}/sq ft</p>
                </div>
                <div className="text-center">
                  <p className="font-medium text-gray-900">{comp.size} sq ft</p>
                  <p className="text-sm text-gray-600">{comp.bhk} BHK</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">Adjustments</p>
                  <div className="space-y-1">
                    <p className="text-xs">Size: {comp.adjustments.size > 0 ? '+' : ''}{comp.adjustments.size}%</p>
                    <p className="text-xs">Condition: {comp.adjustments.condition > 0 ? '+' : ''}{comp.adjustments.condition}%</p>
                    <p className="text-xs">Location: {comp.adjustments.location > 0 ? '+' : ''}{comp.adjustments.location}%</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderProjections = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
        <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
            <Target className="w-5 h-5 text-purple-600" />
          </div>
          Future Value Projections
        </h3>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center p-6 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="text-lg font-semibold text-gray-900 mb-2">6 Months</h4>
            <div className="text-3xl font-bold text-blue-600 mb-2">
              ₹{cmaReport.futureProjections.sixMonths.value}L
            </div>
            <p className="text-green-600 font-medium">
              +{cmaReport.futureProjections.sixMonths.growth}% Growth
            </p>
          </div>
          <div className="text-center p-6 bg-green-50 rounded-lg border border-green-200">
            <h4 className="text-lg font-semibold text-gray-900 mb-2">1 Year</h4>
            <div className="text-3xl font-bold text-green-600 mb-2">
              ₹{cmaReport.futureProjections.oneYear.value}L
            </div>
            <p className="text-green-600 font-medium">
              +{cmaReport.futureProjections.oneYear.growth}% Growth
            </p>
          </div>
          <div className="text-center p-6 bg-purple-50 rounded-lg border border-purple-200">
            <h4 className="text-lg font-semibold text-gray-900 mb-2">3 Years</h4>
            <div className="text-3xl font-bold text-purple-600 mb-2">
              ₹{cmaReport.futureProjections.threeYears.value}L
            </div>
            <p className="text-green-600 font-medium">
              +{cmaReport.futureProjections.threeYears.growth}% Growth
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
        <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center mr-3">
            <Lightbulb className="w-5 h-5 text-yellow-600" />
          </div>
          AI Recommendations
        </h3>
        <div className="space-y-4">
          {cmaReport.aiInsights.recommendations.map((rec, index) => (
            <div key={index} className="flex items-start p-3 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <p className="text-gray-700">{rec}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderDetailedAnalysis = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">
          Risk Analysis & Opportunities
        </h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium mb-3 text-red-400 flex items-center">
              <TrendingDown className="w-4 h-4 mr-2" />
              Risk Factors
            </h4>
            <ul className="space-y-2">
              {cmaReport.aiInsights.riskFactors.map((risk, index) => (
                <li key={index} className="flex items-start">
                  <div className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <span className="text-gray-700">{risk}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-3 text-green-400 flex items-center">
              <TrendingUp className="w-4 h-4 mr-2" />
              Opportunities
            </h4>
            <ul className="space-y-2">
              {cmaReport.aiInsights.opportunities.map((opp, index) => (
                <li key={index} className="flex items-start">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <span className="text-gray-700">{opp}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">
          Report Metadata
        </h3>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-600">Generated At</p>
            <p className="font-medium text-gray-900">
              {new Date(cmaReport.reportMetadata.generatedAt).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-gray-600">Confidence Score</p>
            <p className="font-medium text-gray-900">{cmaReport.reportMetadata.confidence}%</p>
          </div>
          <div>
            <p className="text-gray-600">Data Points Analyzed</p>
            <p className="font-medium text-gray-900">{cmaReport.reportMetadata.dataPoints.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-gray-600">Last Data Update</p>
            <p className="font-medium text-gray-900">{cmaReport.reportMetadata.lastUpdated}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <div className="w-20 h-20 bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <BarChart3 className="w-10 h-10 text-blue-400" />
        </div>
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
          Comparative Market Analysis
        </h1>
        <p className="text-xl text-gray-300 max-w-3xl mx-auto">
          AI-powered market analysis with future value predictions and insights
        </p>
      </div>

      {!cmaReport ? (
        <div className="max-w-4xl mx-auto">
          <div className="bg-gray-900/70 backdrop-blur rounded-xl p-8 border border-gray-800">
            <h2 className="text-2xl font-semibold text-blue-400 mb-6 flex items-center justify-center tracking-wide">
              <div className="w-10 h-10 bg-blue-900/30 rounded-lg flex items-center justify-center mr-3">
                <BarChart3 className="w-6 h-6 text-blue-400" />
              </div>
              <span className="relative">
                Generate CMA Report
                <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-gradient-to-r from-blue-400 to-blue-600"></span>
              </span>
            </h2>
            
            <form onSubmit={generateCMAReport} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Property Address *
                  </label>
                  <input
                    type="text"
                    name="locality"
                    value={propertyData.locality}
                    onChange={handleInputChange}
                    placeholder="Enter complete address"
                    className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Property Type *
                  </label>
                  <select
                    name="propertyType"
                    value={propertyData.propertyType}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select Property Type</option>
                    {propertyTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    BHK *
                  </label>
                  <select
                    name="bhk"
                    value={propertyData.bhk}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select BHK</option>
                    {bhkOptions.map(bhk => (
                      <option key={bhk} value={bhk}>{bhk}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Size (sq ft) *
                  </label>
                  <input
                    type="number"
                    name="size"
                    value={propertyData.size}
                    onChange={handleInputChange}
                    placeholder="e.g., 1500"
                    className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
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
                    className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Market Value (Lakhs)
                  </label>
                  <input
                    type="number"
                    name="currentValue"
                    value={propertyData.currentValue}
                    onChange={handleInputChange}
                    placeholder="e.g., 250"
                    className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={!isFormValid() || loading}
                className={`w-full py-3 px-6 rounded-lg font-semibold text-white transition-colors ${
                  isFormValid() && !loading
                    ? 'bg-blue-600 hover:bg-blue-700'
                    : 'bg-gray-600 cursor-not-allowed'
                }`}
              >
                {loading ? 'Generating CMA Report...' : 'Generate AI-Powered CMA Report'}
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="space-y-6" ref={reportRef}>
          {/* Report Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-500 rounded-xl shadow-md p-6 text-white">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">
                  CMA Report Generated Successfully
                </h2>
                <p className="opacity-90">
                  AI-powered analysis completed with {cmaReport.reportMetadata.confidence}% confidence
                </p>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="bg-gray-900/70 backdrop-blur rounded-xl border border-gray-800">
            <div className="border-b border-gray-200">
              <nav className="flex space-x-8 px-6">
                {[
                  { id: 'overview', name: 'Overview', icon: BarChart3 },
                  { id: 'comparables', name: 'Comparables', icon: Home },
                  { id: 'projections', name: 'Future Projections', icon: Target },
                  { id: 'analysis', name: 'Detailed Analysis', icon: FileText }
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center transition-colors ${
                        activeTab === tab.id
                          ? 'border-blue-500 text-blue-400'
                          : 'border-transparent text-gray-400 hover:text-gray-200'
                      }`}
                    >
                      <Icon className="w-4 h-4 mr-2" />
                      {tab.name}
                    </button>
                  );
                })}
              </nav>
            </div>
            
            <div className="p-6">
              {activeTab === 'overview' && renderOverview()}
              {activeTab === 'comparables' && renderComparables()}
              {activeTab === 'projections' && renderProjections()}
              {activeTab === 'analysis' && renderDetailedAnalysis()}
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 text-center max-w-md mx-4 shadow-xl">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              AI Analysis in Progress
            </h3>
            <p className="text-gray-600 mb-4">
              Our advanced AI models are analyzing market data, comparable properties, and generating future projections...
            </p>
            <div className="text-sm text-gray-500">
              This may take a few moments as we process thousands of data points
            </div>
          </div>
        </div>
      )}

      {cmaReport && (
        <div className="flex justify-end mt-4">
          <button
            onClick={async () => {
              if (!reportRef.current) return;
              const canvas = await html2canvas(reportRef.current, { scale: 2, backgroundColor: '#000' });
              const imgData = canvas.toDataURL('image/png');
              const pdf = new jsPDF('p', 'mm', 'a4');
              const pageWidth = pdf.internal.pageSize.getWidth();
              const pageHeight = pdf.internal.pageSize.getHeight();
              const imgWidth = pageWidth;
              const imgHeight = canvas.height * (imgWidth / canvas.width);
              let position = 0;
              let heightLeft = imgHeight;
              pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
              heightLeft -= pageHeight;
              while (heightLeft > 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
              }
              pdf.save('CMA_Report.pdf');
            }}
            className="inline-flex items-center px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-[0_0_20px_rgba(37,99,235,0.35)]"
          >
            <FileText className="w-4 h-4 mr-2" /> Download CMA Report
          </button>
        </div>
      )}
    </div>
  );
};

export default CMAAnalysis;
