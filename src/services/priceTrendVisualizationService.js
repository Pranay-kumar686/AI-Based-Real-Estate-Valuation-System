// Price Trend Visualization Service
// Advanced Time Series Analysis with ARIMA, SARIMA, SMA, and Regression Models

import { realEstateModelService } from './realEstateModelService.js';
import { priceTrendUtils } from './priceTrendUtils.js';

export class PriceTrendVisualizationService {
  constructor() {
    this.historicalData = new Map();
    this.modelCache = new Map();
    this.predictionCache = new Map();
    
    // Model configurations
    this.modelConfigs = {
      sma: {
        shortPeriod: 3,   // 3 months
        mediumPeriod: 6,  // 6 months
        longPeriod: 12    // 12 months
      },
      arima: {
        p: 2,  // AutoRegressive order
        d: 1,  // Differencing order
        q: 2   // Moving Average order
      },
      sarima: {
        p: 2, d: 1, q: 2,  // Non-seasonal components
        P: 1, D: 1, Q: 1,  // Seasonal components
        s: 12              // Seasonal period (12 months)
      },
      regression: {
        polynomialDegree: 2,
        features: ['time', 'seasonality', 'economic_indicators']
      }
    };
  }

  // Generate comprehensive price trend analysis
  async generatePriceTrendAnalysis(propertyData, options = {}) {
    try {
      const {
        predictionMonths = 12,
        includeModels = ['sma', 'arima', 'sarima', 'regression'],
        confidence = 0.95,
        visualizationType = 'comprehensive'
      } = options;

    // Get or generate historical data
    const historicalPrices = await priceTrendUtils.getHistoricalPriceData(propertyData);
      
      if (!historicalPrices || historicalPrices.length < 12) {
        return this.generateSimulatedAnalysis(propertyData, predictionMonths);
      }

      // Apply different forecasting models
      const modelResults = {};
      
      if (includeModels.includes('sma')) {
        modelResults.sma = this.calculateSMA(historicalPrices);
      }
      
      if (includeModels.includes('arima')) {
        modelResults.arima = this.calculateARIMA(historicalPrices, predictionMonths);
      }
      
      if (includeModels.includes('sarima')) {
        modelResults.sarima = this.calculateSARIMA(historicalPrices, predictionMonths);
      }
      
      if (includeModels.includes('regression')) {
        modelResults.regression = this.calculateRegressionForecast(historicalPrices, predictionMonths);
      }

      // Generate ensemble forecast
      const ensembleForecast = this.generateEnsembleForecast(modelResults, predictionMonths);

      // Create visualization data
      const visualizationData = this.createVisualizationData(
        historicalPrices,
        modelResults,
        ensembleForecast,
        visualizationType
      );

      // Generate insights and analysis
      const insights = this.generateTrendInsights(
        historicalPrices,
        modelResults,
        ensembleForecast,
        propertyData
      );

      return {
        success: true,
        data: {
          historical: historicalPrices,
          predictions: modelResults,
          ensemble: ensembleForecast,
          visualization: visualizationData,
          insights: insights,
          metadata: {
            propertyInfo: propertyData,
            analysisDate: new Date().toISOString(),
            predictionHorizon: predictionMonths,
            modelsUsed: includeModels,
            confidence: confidence
          }
        }
      };

    } catch (error) {
      console.error('Price trend analysis error:', error);
      return {
        success: false,
        error: error.message,
        fallback: await this.generateSimulatedAnalysis(propertyData, options.predictionMonths || 12)
      };
    }
  }

  // Simple Moving Average calculation
  calculateSMA(historicalData) {
    const { shortPeriod, mediumPeriod, longPeriod } = this.modelConfigs.sma;
    
    const calculateMovingAverage = (data, period) => {
      const result = [];
      for (let i = period - 1; i < data.length; i++) {
        const sum = data.slice(i - period + 1, i + 1)
          .reduce((acc, val) => acc + val.price, 0);
        result.push({
          date: data[i].date,
          value: sum / period,
          period: period
        });
      }
      return result;
    };

    return {
      short: calculateMovingAverage(historicalData, shortPeriod),
      medium: calculateMovingAverage(historicalData, mediumPeriod),
      long: calculateMovingAverage(historicalData, longPeriod),
      metadata: {
        model: 'Simple Moving Average',
        periods: { short: shortPeriod, medium: mediumPeriod, long: longPeriod }
      }
    };
  }

  // ARIMA model (simplified implementation)
  calculateARIMA(historicalData, predictionMonths) {
    const { p, d, q } = this.modelConfigs.arima;
    
    // Extract price values
    const prices = historicalData.map(d => d.price);
    
    // Apply differencing to make series stationary
    const differencedSeries = this.applyDifferencing(prices, d);
    
    // Calculate AR and MA components (simplified)
    const arCoefficients = this.calculateARCoefficients(differencedSeries, p);
    const maCoefficients = this.calculateMACoefficients(differencedSeries, q);
    
    // Generate predictions
    const predictions = this.generateARIMAPredictions(
      differencedSeries,
      arCoefficients,
      maCoefficients,
      predictionMonths,
      d
    );

    return {
      predictions: predictions,
      coefficients: {
        ar: arCoefficients,
        ma: maCoefficients
      },
      parameters: { p, d, q },
      accuracy: priceTrendUtils.calculateModelAccuracy(historicalData, predictions, 'arima'),
      metadata: {
        model: 'ARIMA',
        description: 'AutoRegressive Integrated Moving Average'
      }
    };
  }

  // SARIMA model (Seasonal ARIMA)
  calculateSARIMA(historicalData, predictionMonths) {
    const { p, d, q, P, D, Q, s } = this.modelConfigs.sarima;
    
    const prices = historicalData.map(d => d.price);
    
    // Apply seasonal and non-seasonal differencing
    const differencedSeries = this.applySeasonalDifferencing(prices, d, D, s);
    
    // Calculate seasonal and non-seasonal components
    const arCoefficients = this.calculateARCoefficients(differencedSeries, p);
    const maCoefficients = this.calculateMACoefficients(differencedSeries, q);
    const sarCoefficients = priceTrendUtils.calculateSeasonalARCoefficients(differencedSeries, P, s);
    const smaCoefficients = priceTrendUtils.calculateSeasonalMACoefficients(differencedSeries, Q, s);
    
    // Generate seasonal predictions
    const predictions = priceTrendUtils.generateSARIMAPredictions(
      differencedSeries,
      { ar: arCoefficients, ma: maCoefficients, sar: sarCoefficients, sma: smaCoefficients },
      predictionMonths,
      { d, D, s }
    );

    return {
      predictions: predictions,
      coefficients: {
        ar: arCoefficients,
        ma: maCoefficients,
        seasonal_ar: sarCoefficients,
        seasonal_ma: smaCoefficients
      },
      parameters: { p, d, q, P, D, Q, s },
      seasonality: priceTrendUtils.detectSeasonality(historicalData),
      accuracy: priceTrendUtils.calculateModelAccuracy(historicalData, predictions, 'sarima'),
      metadata: {
        model: 'SARIMA',
        description: 'Seasonal AutoRegressive Integrated Moving Average'
      }
    };
  }

  // Polynomial Regression forecast
  calculateRegressionForecast(historicalData, predictionMonths) {
    const { polynomialDegree } = this.modelConfigs.regression;
    
    // Prepare feature matrix
    const features = priceTrendUtils.prepareRegressionFeatures(historicalData);
    const prices = historicalData.map(d => d.price);
    
    // Fit polynomial regression
    const coefficients = priceTrendUtils.fitPolynomialRegression(features, prices, polynomialDegree);
    
    // Generate future features and predictions
    const futureFeatures = priceTrendUtils.generateFutureFeatures(historicalData, predictionMonths);
    const predictions = priceTrendUtils.applyRegressionModel(futureFeatures, coefficients);

    return {
      predictions: predictions,
      coefficients: coefficients,
      r_squared: priceTrendUtils.calculateRSquared(features, prices, coefficients),
      trend_analysis: this.analyzeTrend(historicalData),
      seasonality: priceTrendUtils.analyzeSeasonality(historicalData),
      accuracy: priceTrendUtils.calculateModelAccuracy(historicalData, predictions, 'regression'),
      metadata: {
        model: 'Polynomial Regression',
        degree: polynomialDegree,
        description: 'Time series regression with polynomial features'
      }
    };
  }

  // Generate ensemble forecast combining all models
  generateEnsembleForecast(modelResults, predictionMonths) {
    const models = Object.keys(modelResults);
    const ensemblePredictions = [];
    
    // Weight models based on their historical accuracy
    const weights = this.calculateModelWeights(modelResults);
    
    for (let i = 0; i < predictionMonths; i++) {
      let weightedSum = 0;
      let totalWeight = 0;
      
      models.forEach(model => {
        if (modelResults[model].predictions && modelResults[model].predictions[i]) {
          const prediction = modelResults[model].predictions[i].value;
          const weight = weights[model] || 0.25;
          
          weightedSum += prediction * weight;
          totalWeight += weight;
        }
      });
      
      const ensembleValue = totalWeight > 0 ? weightedSum / totalWeight : 0;
      
      // Calculate prediction confidence intervals
      const confidence = this.calculateEnsembleConfidence(modelResults, i);
      
      ensemblePredictions.push({
        month: i + 1,
        value: ensembleValue,
        confidence_lower: ensembleValue * (1 - confidence.margin),
        confidence_upper: ensembleValue * (1 + confidence.margin),
        date: new Date(Date.now() + (i + 1) * 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
      });
    }
    
    return {
      predictions: ensemblePredictions,
      weights: weights,
      consensus: priceTrendUtils.calculateConsensusMetrics(modelResults),
      metadata: {
        model: 'Ensemble Forecast',
        description: 'Weighted combination of all models',
        contributors: models
      }
    };
  }

  // Create visualization data for charts
  createVisualizationData(historicalData, modelResults, ensembleForecast, visualizationType) {
    const baseData = {
      historical: historicalData.map(d => ({
        date: d.date,
        price: d.price,
        type: 'historical'
      }))
    };

    // Add model predictions
    Object.keys(modelResults).forEach(modelName => {
      if (modelResults[modelName].predictions) {
        baseData[`${modelName}_predictions`] = modelResults[modelName].predictions.map(p => ({
          date: p.date,
          price: p.value,
          type: 'prediction',
          model: modelName
        }));
      }
    });

    // Add ensemble predictions
    baseData.ensemble_predictions = ensembleForecast.predictions.map(p => ({
      date: p.date,
      price: p.value,
      confidence_lower: p.confidence_lower,
      confidence_upper: p.confidence_upper,
      type: 'ensemble'
    }));

    // Add moving averages if SMA was calculated
    if (modelResults.sma) {
      baseData.moving_averages = {
        short: modelResults.sma.short,
        medium: modelResults.sma.medium,
        long: modelResults.sma.long
      };
    }

    return {
      chartData: baseData,
      chartConfig: this.getChartConfiguration(visualizationType),
      summary: priceTrendUtils.generateVisualizationSummary(historicalData, ensembleForecast)
    };
  }

  // Generate comprehensive insights
  generateTrendInsights(historicalData, modelResults, ensembleForecast, propertyData) {
    const insights = {
      current_trend: this.analyzeTrend(historicalData.slice(-6)), // Last 6 months
      price_direction: priceTrendUtils.determinePriceDirection(ensembleForecast.predictions),
      volatility: priceTrendUtils.calculateVolatility(historicalData),
      seasonal_patterns: priceTrendUtils.analyzeSeasonality(historicalData),
      model_consensus: priceTrendUtils.analyzeModelConsensus(modelResults),
      investment_timing: priceTrendUtils.analyzeInvestmentTiming(historicalData, ensembleForecast),
      risk_assessment: priceTrendUtils.assessInvestmentRisk(historicalData, ensembleForecast),
      market_phase: priceTrendUtils.determineMarketPhase(historicalData)
    };

    // Generate actionable recommendations
    insights.recommendations = priceTrendUtils.generateRecommendations(insights, propertyData);

    return insights;
  }

  // Generate simulated analysis when historical data is insufficient
  async generateSimulatedAnalysis(propertyData, predictionMonths = 12) {
    // Get current market estimates
    const currentPrice = await this.getCurrentPriceEstimate(propertyData);
    
    // Generate synthetic historical data based on market conditions
    const syntheticHistory = this.generateSyntheticHistory(currentPrice, propertyData);
    
    // Apply simplified forecasting
    const simpleForecast = priceTrendUtils.generateSimpleForecast(syntheticHistory, predictionMonths);
    
    return {
      success: true,
      simulated: true,
      data: {
        historical: syntheticHistory,
        predictions: {
          trend_based: simpleForecast
        },
        visualization: {
          chartData: {
            historical: syntheticHistory,
            trend_predictions: simpleForecast
          }
        },
        insights: {
          disclaimer: "This analysis is based on simulated data due to limited historical information",
          trend: this.analyzeTrend(syntheticHistory),
          forecast_summary: priceTrendUtils.summarizeForecast(simpleForecast)
        }
      }
    };
  }

  // Utility methods for time series analysis

  applyDifferencing(series, order) {
    let result = [...series];
    for (let i = 0; i < order; i++) {
      const differenced = [];
      for (let j = 1; j < result.length; j++) {
        differenced.push(result[j] - result[j - 1]);
      }
      result = differenced;
    }
    return result;
  }

  applySeasonalDifferencing(series, d, D, s) {
    // Apply regular differencing
    let result = this.applyDifferencing(series, d);
    
    // Apply seasonal differencing
    for (let i = 0; i < D; i++) {
      const seasonallyDifferenced = [];
      for (let j = s; j < result.length; j++) {
        seasonallyDifferenced.push(result[j] - result[j - s]);
      }
      result = seasonallyDifferenced;
    }
    
    return result;
  }

  calculateARCoefficients(series, order) {
    // Simplified AR coefficient calculation using Yule-Walker equations
    const coefficients = [];
    for (let i = 1; i <= order; i++) {
      const coeff = this.calculateAutoCorrelation(series, i) * 0.5; // Simplified
      coefficients.push(coeff);
    }
    return coefficients;
  }

  calculateMACoefficients(series, order) {
    // Simplified MA coefficient calculation
    const coefficients = [];
    for (let i = 1; i <= order; i++) {
      coefficients.push(0.3 / i); // Simplified approach
    }
    return coefficients;
  }

  calculateAutoCorrelation(series, lag) {
    if (lag >= series.length) return 0;
    
    const n = series.length - lag;
    const mean = series.reduce((a, b) => a + b, 0) / series.length;
    
    let numerator = 0;
    let denominator = 0;
    
    for (let i = 0; i < n; i++) {
      numerator += (series[i] - mean) * (series[i + lag] - mean);
    }
    
    for (let i = 0; i < series.length; i++) {
      denominator += Math.pow(series[i] - mean, 2);
    }
    
    return denominator !== 0 ? numerator / denominator : 0;
  }

  generateARIMAPredictions(series, arCoeff, maCoeff, months, d) {
    const predictions = [];
    const errors = new Array(maCoeff.length).fill(0);
    
    for (let i = 0; i < months; i++) {
      let prediction = 0;
      
      // AR component
      for (let j = 0; j < arCoeff.length && j < series.length; j++) {
        prediction += arCoeff[j] * series[series.length - 1 - j];
      }
      
      // MA component
      for (let j = 0; j < maCoeff.length; j++) {
        prediction += maCoeff[j] * errors[errors.length - 1 - j];
      }
      
      // Update series and errors for next prediction
      series.push(prediction);
      errors.push(0); // Simplified error term
      
      predictions.push({
        month: i + 1,
        value: Math.max(prediction, 0), // Ensure positive prices
        date: new Date(Date.now() + (i + 1) * 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
      });
    }
    
    return predictions;
  }

  async getCurrentPriceEstimate(propertyData) {
    try {
      const valuation = realEstateModelService.estimatePropertyValue(propertyData);
      return valuation.estimatedPrice || 50; // Default fallback
    } catch (error) {
      // Fallback estimation based on property characteristics
      const basePrice = 30; // Base price in lakhs
      const bhkMultiplier = (propertyData.bhk || 2) * 15;
      const cityMultiplier = this.getCityPriceMultiplier(propertyData.city);
      const sizeMultiplier = (propertyData.sizeInSqft || 1000) * 0.05;
      
      return basePrice + bhkMultiplier * cityMultiplier + sizeMultiplier;
    }
  }

  getCityPriceMultiplier(city) {
    const multipliers = {
      'Mumbai': 3.0,
      'Delhi': 2.5,
      'Bangalore': 2.2,
      'Hyderabad': 1.8,
      'Chennai': 1.7,
      'Pune': 1.6,
      'Gurugram': 2.3,
      'Gurgaon': 2.3,
      'Noida': 1.9
    };
    
    return multipliers[city] || 1.2;
  }

  generateSyntheticHistory(currentPrice, propertyData, months = 24) {
    const history = [];
    const baseDate = new Date();
    baseDate.setMonth(baseDate.getMonth() - months);
    
    // Generate trend with some volatility
    for (let i = 0; i < months; i++) {
      const date = new Date(baseDate);
      date.setMonth(date.getMonth() + i);
      
      // Add trend and seasonal components
      const trend = currentPrice * (0.95 + (i / months) * 0.1); // Gradual increase
      const seasonal = Math.sin((i / 12) * 2 * Math.PI) * currentPrice * 0.05; // 5% seasonal variation
      const noise = (Math.random() - 0.5) * currentPrice * 0.1; // 10% random noise
      
      const price = Math.max(trend + seasonal + noise, currentPrice * 0.5);
      
      history.push({
        date: date.toISOString().slice(0, 10),
        price: Math.round(price * 100) / 100,
        type: 'synthetic'
      });
    }
    
    return history;
  }

  // Export methods for integration with other services
  async getVisualizationForProperty(propertyData, options = {}) {
    return await this.generatePriceTrendAnalysis(propertyData, options);
  }

  async getQuickTrendSummary(propertyData) {
    const analysis = await this.generatePriceTrendAnalysis(propertyData, {
      predictionMonths: 6,
      includeModels: ['sma', 'regression'],
      visualizationType: 'simple'
    });
    
    return {
      current_trend: analysis.data?.insights?.current_trend || 'stable',
      forecast_direction: analysis.data?.insights?.price_direction || 'neutral',
      confidence: 'medium',
      next_6_months: analysis.data?.ensemble?.predictions?.slice(0, 6) || []
    };
  }

  // Additional utility methods would be implemented here...
  
  calculateModelWeights(modelResults) {
    // Simplified weight calculation based on accuracy
    const weights = {};
    const models = Object.keys(modelResults);
    
    models.forEach(model => {
      weights[model] = 1.0 / models.length; // Equal weights for now
    });
    
    return weights;
  }

  calculateEnsembleConfidence(modelResults, index) {
    // Calculate prediction variance across models
    const predictions = [];
    Object.keys(modelResults).forEach(model => {
      if (modelResults[model].predictions && modelResults[model].predictions[index]) {
        predictions.push(modelResults[model].predictions[index].value);
      }
    });
    
    if (predictions.length === 0) return { margin: 0.2 };
    
    const mean = predictions.reduce((a, b) => a + b, 0) / predictions.length;
    const variance = predictions.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / predictions.length;
    const standardError = Math.sqrt(variance);
    
    return {
      margin: Math.min(standardError / mean, 0.3), // Cap at 30%
      std_error: standardError
    };
  }

  analyzeTrend(data) {
    if (data.length < 3) return 'insufficient_data';
    
    const prices = data.map(d => d.price);
    const n = prices.length;
    
    // Calculate linear trend
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    
    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += prices[i];
      sumXY += i * prices[i];
      sumX2 += i * i;
    }
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const avgPrice = sumY / n;
    const trendPercent = (slope / avgPrice) * 100;
    
    if (trendPercent > 2) return 'strongly_increasing';
    if (trendPercent > 0.5) return 'increasing';
    if (trendPercent > -0.5) return 'stable';
    if (trendPercent > -2) return 'decreasing';
    return 'strongly_decreasing';
  }

  getChartConfiguration(type) {
    const configs = {
      comprehensive: {
        showHistorical: true,
        showPredictions: true,
        showConfidenceBands: true,
        showMovingAverages: true,
        colors: {
          historical: '#2563eb',
          predictions: '#dc2626',
          ensemble: '#059669',
          confidence: 'rgba(5, 150, 105, 0.2)'
        }
      },
      simple: {
        showHistorical: true,
        showPredictions: true,
        showConfidenceBands: false,
        showMovingAverages: false,
        colors: {
          historical: '#374151',
          predictions: '#f59e0b'
        }
      }
    };
    
    return configs[type] || configs.simple;
  }
}

// Export singleton instance
export const priceTrendVisualizationService = new PriceTrendVisualizationService();
