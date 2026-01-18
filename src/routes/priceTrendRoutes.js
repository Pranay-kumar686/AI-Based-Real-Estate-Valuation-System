// Price Trend Routes Configuration
// API routes for price trend visualization and forecasting endpoints

import express from 'express';
import { priceTrendController } from '../controllers/priceTrendController.js';

const router = express.Router();

// Middleware to add request start time for performance tracking
router.use((req, res, next) => {
  req.startTime = Date.now();
  next();
});

// Middleware for request validation
const validatePropertyData = (req, res, next) => {
  if (req.method === 'POST' && (!req.body || Object.keys(req.body).length === 0)) {
    return res.status(400).json({
      success: false,
      error: 'Property data is required in request body',
      example: {
        city: 'Mumbai',
        bhk: 2,
        sizeInSqft: 1200,
        propertyType: 'apartment',
        state: 'Maharashtra'
      }
    });
  }
  next();
};

// Main Routes

/**
 * @route POST /api/price-trends/analysis
 * @description Get comprehensive price trend analysis with all forecasting models
 * @query predictionMonths - Number of months to forecast (default: 12)
 * @query includeModels - Comma-separated list of models to include (default: all)
 * @query visualizationType - 'comprehensive' or 'simple' (default: comprehensive)
 * @query confidence - Confidence level for predictions (default: 0.95)
 * @body Property data object
 */
router.post('/analysis', validatePropertyData, priceTrendController.getPriceTrendAnalysis);

/**
 * @route POST /api/price-trends/summary
 * @description Get quick trend summary with basic forecasting
 * @body Property data object
 */
router.post('/summary', validatePropertyData, priceTrendController.getQuickTrendSummary);

/**
 * @route POST /api/price-trends/visualization
 * @description Get data optimized for chart visualization
 * @query predictionMonths - Number of months to forecast (default: 12)
 * @query includeModels - Models to include in visualization (default: sma,regression)
 * @query visualizationType - Chart complexity (default: simple)
 * @body Property data object
 */
router.post('/visualization', validatePropertyData, priceTrendController.getPriceTrendVisualization);

/**
 * @route POST /api/price-trends/insights
 * @description Get trend insights and analysis only (no raw data)
 * @query predictionMonths - Forecast horizon (default: 6)
 * @body Property data object
 */
router.post('/insights', validatePropertyData, priceTrendController.getTrendInsights);

/**
 * @route POST /api/price-trends/investment
 * @description Get investment recommendations based on trend analysis
 * @query predictionMonths - Investment horizon (default: 12)
 * @body Property data object
 */
router.post('/investment', validatePropertyData, priceTrendController.getInvestmentRecommendations);

/**
 * @route POST /api/price-trends/patterns
 * @description Analyze historical price patterns and seasonality
 * @body Property data object
 */
router.post('/patterns', validatePropertyData, priceTrendController.getHistoricalPatterns);

/**
 * @route POST /api/price-trends/compare
 * @description Compare trends across multiple properties
 * @body Object with 'properties' array (2-5 properties)
 */
router.post('/compare', (req, res, next) => {
  if (!req.body.properties || !Array.isArray(req.body.properties)) {
    return res.status(400).json({
      success: false,
      error: 'Properties array is required in request body',
      example: {
        properties: [
          { city: 'Mumbai', bhk: 2, sizeInSqft: 1200 },
          { city: 'Delhi', bhk: 3, sizeInSqft: 1500 }
        ]
      }
    });
  }
  next();
}, priceTrendController.comparePropertyTrends);

// Utility Routes

/**
 * @route GET /api/price-trends/models
 * @description Get information about available forecasting models
 */
router.get('/models', (req, res) => {
  res.json({
    success: true,
    data: {
      available_models: [
        {
          name: 'sma',
          display_name: 'Simple Moving Average',
          description: 'Basic trend analysis using moving averages of different periods',
          accuracy: 'Medium',
          speed: 'Very Fast',
          best_for: 'Short-term trends and smoothing price volatility'
        },
        {
          name: 'arima',
          display_name: 'ARIMA',
          description: 'AutoRegressive Integrated Moving Average model for time series forecasting',
          accuracy: 'High',
          speed: 'Medium',
          best_for: 'Medium-term forecasting with trend and volatility analysis'
        },
        {
          name: 'sarima',
          display_name: 'Seasonal ARIMA',
          description: 'ARIMA with seasonal components for cyclical pattern detection',
          accuracy: 'Very High',
          speed: 'Slow',
          best_for: 'Long-term forecasting with seasonal patterns'
        },
        {
          name: 'regression',
          display_name: 'Polynomial Regression',
          description: 'Time series regression with polynomial features and seasonality',
          accuracy: 'High',
          speed: 'Fast',
          best_for: 'Trend analysis and feature-based forecasting'
        }
      ],
      model_combinations: [
        {
          name: 'quick',
          models: ['sma'],
          description: 'Fast analysis for basic trends',
          recommended_for: 'Quick assessments'
        },
        {
          name: 'standard',
          models: ['sma', 'regression'],
          description: 'Balanced accuracy and speed',
          recommended_for: 'Most general use cases'
        },
        {
          name: 'comprehensive',
          models: ['sma', 'arima', 'sarima', 'regression'],
          description: 'All models for maximum accuracy',
          recommended_for: 'Detailed investment analysis'
        }
      ]
    }
  });
});

/**
 * @route GET /api/price-trends/config
 * @description Get default configuration parameters
 */
router.get('/config', (req, res) => {
  res.json({
    success: true,
    data: {
      default_parameters: {
        predictionMonths: 12,
        confidence: 0.95,
        visualizationType: 'comprehensive',
        includeModels: ['sma', 'arima', 'sarima', 'regression']
      },
      parameter_ranges: {
        predictionMonths: { min: 1, max: 36, recommended: [6, 12, 24] },
        confidence: { min: 0.8, max: 0.99, recommended: [0.90, 0.95, 0.99] }
      },
      visualization_types: [
        {
          type: 'simple',
          description: 'Basic chart with historical data and main forecast',
          features: ['historical_data', 'main_forecast']
        },
        {
          type: 'comprehensive',
          description: 'Detailed chart with all models, confidence bands, and moving averages',
          features: ['historical_data', 'all_forecasts', 'confidence_bands', 'moving_averages', 'seasonality']
        }
      ],
      supported_properties: {
        required: [],
        optional: ['city', 'state', 'bhk', 'sizeInSqft', 'propertyType', 'locality', 'furnishingStatus', 'builtYear'],
        property_types: ['apartment', 'house', 'villa', 'penthouse', 'studio'],
        furnishing_types: ['furnished', 'semi-furnished', 'unfurnished']
      }
    }
  });
});

/**
 * @route GET /api/price-trends/health
 * @description Health check endpoint for price trend service
 */
router.get('/health', async (req, res) => {
  try {
    // Simple test to ensure services are working
    const testProperty = {
      city: 'Mumbai',
      bhk: 2,
      sizeInSqft: 1000,
      propertyType: 'apartment'
    };

    const startTime = Date.now();
    const summary = await priceTrendController.getQuickTrendSummary(
      { body: testProperty },
      { 
        json: (data) => data, 
        status: () => ({ json: (data) => data })
      }
    );
    const responseTime = Date.now() - startTime;

    res.json({
      success: true,
      status: 'healthy',
      data: {
        service_name: 'Price Trend Visualization Service',
        version: '1.0.0',
        response_time_ms: responseTime,
        available_endpoints: [
          'POST /analysis',
          'POST /summary', 
          'POST /visualization',
          'POST /insights',
          'POST /investment',
          'POST /patterns',
          'POST /compare',
          'GET /models',
          'GET /config',
          'GET /health'
        ],
        test_result: summary ? 'passed' : 'failed'
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      status: 'unhealthy',
      error: error.message
    });
  }
});

// Error handling middleware for this router
router.use((error, req, res, next) => {
  console.error('Price trend route error:', error);
  
  res.status(500).json({
    success: false,
    error: 'Internal server error in price trend service',
    message: error.message,
    timestamp: new Date().toISOString()
  });
});

// 404 handler for unmatched routes
router.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Price trend endpoint not found',
    available_endpoints: [
      'POST /api/price-trends/analysis',
      'POST /api/price-trends/summary',
      'POST /api/price-trends/visualization',
      'POST /api/price-trends/insights',
      'POST /api/price-trends/investment',
      'POST /api/price-trends/patterns',
      'POST /api/price-trends/compare',
      'GET /api/price-trends/models',
      'GET /api/price-trends/config',
      'GET /api/price-trends/health'
    ]
  });
});

export default router;
