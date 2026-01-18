# Price Trend Visualization Service

## Overview

The Price Trend Visualization Service provides comprehensive time series analysis and forecasting for real estate properties using multiple advanced models including ARIMA, SARIMA, Simple Moving Average (SMA), and Polynomial Regression. This service enables investors and analysts to visualize historical price trends and predict future price movements.

## Features

- **Multiple Forecasting Models**: ARIMA, SARIMA, SMA, and Regression models
- **Ensemble Forecasting**: Combines predictions from multiple models for improved accuracy
- **Investment Analysis**: Provides investment timing recommendations and risk assessments
- **Seasonal Pattern Detection**: Identifies cyclical patterns in price movements
- **Property Comparison**: Compare trends across multiple properties
- **Flexible Visualization**: Simple and comprehensive chart configurations

## API Endpoints

### Core Analysis Endpoints

#### 1. Comprehensive Analysis
```http
POST /api/price-trends/analysis
```

Get complete price trend analysis with all forecasting models.

**Query Parameters:**
- `predictionMonths` (integer, default: 12): Number of months to forecast
- `includeModels` (array/string, default: all): Models to include (`sma`, `arima`, `sarima`, `regression`)
- `visualizationType` (string, default: comprehensive): Chart complexity (`simple`, `comprehensive`)
- `confidence` (float, default: 0.95): Confidence level for predictions

**Request Body:**
```json
{
  "city": "Mumbai",
  "state": "Maharashtra", 
  "bhk": 2,
  "sizeInSqft": 1200,
  "propertyType": "apartment",
  "locality": "Andheri",
  "furnishingStatus": "semi-furnished"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "historical": [...],
    "predictions": {
      "sma": {...},
      "arima": {...},
      "sarima": {...},
      "regression": {...}
    },
    "ensemble": {
      "predictions": [...],
      "weights": {...},
      "consensus": {...}
    },
    "visualization": {
      "chartData": {...},
      "chartConfig": {...},
      "summary": {...}
    },
    "insights": {
      "current_trend": "increasing",
      "price_direction": "bullish",
      "volatility": 0.12,
      "seasonal_patterns": {...},
      "investment_timing": {...},
      "risk_assessment": {...},
      "recommendations": [...]
    }
  }
}
```

#### 2. Quick Summary
```http
POST /api/price-trends/summary
```

Get basic trend summary with simplified forecasting.

**Request Body:** Same as above

**Response:**
```json
{
  "success": true,
  "data": {
    "current_trend": "stable",
    "forecast_direction": "bullish",
    "confidence": "medium",
    "next_6_months": [
      { "month": 1, "value": 52.3, "date": "2024-02-01" },
      { "month": 2, "value": 53.1, "date": "2024-03-01" }
    ]
  }
}
```

#### 3. Visualization Data
```http
POST /api/price-trends/visualization
```

Get data optimized for chart visualization.

**Query Parameters:**
- `predictionMonths` (default: 12)
- `includeModels` (default: `sma,regression`)
- `visualizationType` (default: simple)

**Response:**
```json
{
  "success": true,
  "data": {
    "historical": [
      { "date": "2023-01-01", "price": 45.2, "type": "historical" }
    ],
    "predictions": {
      "sma_predictions": [...],
      "regression_predictions": [...]
    },
    "ensemble": {
      "predictions": [
        { 
          "date": "2024-02-01", 
          "value": 52.3,
          "confidence_lower": 49.8,
          "confidence_upper": 54.8
        }
      ]
    },
    "summary": {
      "current_price": 50.2,
      "projected_price": 55.8,
      "total_change_percent": 11.2,
      "trend_summary": "Moderate growth expected"
    }
  },
  "metadata": {
    "chart_config": {
      "showHistorical": true,
      "showPredictions": true,
      "colors": {...}
    }
  }
}
```

### Specialized Analysis Endpoints

#### 4. Investment Recommendations
```http
POST /api/price-trends/investment
```

Get investment-focused analysis and recommendations.

**Response:**
```json
{
  "success": true,
  "data": {
    "recommendations": [
      {
        "type": "investment",
        "priority": "high", 
        "action": "consider_buying",
        "reason": "Strong upward price trend predicted"
      }
    ],
    "investment_timing": {
      "recommendation": "good_buy",
      "reasoning": ["Strong positive forecast trend"],
      "confidence": 0.78,
      "market_phase": "bull_market"
    },
    "risk_assessment": {
      "level": "medium",
      "score": 0.45,
      "factors": ["Regular monitoring recommended"],
      "recommendations": ["Diversify investment portfolio"]
    },
    "forecast_summary": {
      "current_trend": "increasing",
      "predicted_direction": "bullish",
      "confidence": "high",
      "time_horizon": "12 months"
    }
  }
}
```

#### 5. Historical Patterns
```http
POST /api/price-trends/patterns
```

Analyze historical price patterns and seasonality.

**Response:**
```json
{
  "success": true,
  "data": {
    "seasonal_patterns": {
      "detected": true,
      "period": 12,
      "strength": 0.65,
      "pattern": "spring_peak"
    },
    "volatility": 0.08,
    "market_phase": "stable_market",
    "trend_analysis": "increasing",
    "moving_averages": {
      "short": [...],
      "medium": [...],
      "long": [...]
    }
  }
}
```

#### 6. Property Comparison
```http
POST /api/price-trends/compare
```

Compare trends across multiple properties (2-5 properties).

**Request Body:**
```json
{
  "properties": [
    { "city": "Mumbai", "bhk": 2, "sizeInSqft": 1200 },
    { "city": "Delhi", "bhk": 2, "sizeInSqft": 1300 },
    { "city": "Bangalore", "bhk": 3, "sizeInSqft": 1500 }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "individual_analyses": [
      {
        "property_index": 0,
        "property_data": {...},
        "trend_summary": {...}
      }
    ],
    "comparison_insights": {
      "trend_distribution": {
        "increasing": 2,
        "stable": 1
      },
      "best_performing": {
        "index": 0,
        "score": 4.2,
        "trend": "increasing"
      },
      "market_consensus": {
        "level": "strong",
        "dominant_trend": "increasing"
      },
      "recommendations": [...]
    }
  }
}
```

### Utility Endpoints

#### 7. Available Models
```http
GET /api/price-trends/models
```

Get information about forecasting models.

#### 8. Configuration
```http
GET /api/price-trends/config
```

Get default parameters and supported options.

#### 9. Health Check
```http
GET /api/price-trends/health
```

Service health status and performance metrics.

## Usage Examples

### JavaScript/Node.js

```javascript
import axios from 'axios';

// Basic trend analysis
const analyzePriceTrend = async (propertyData) => {
  try {
    const response = await axios.post('/api/price-trends/analysis', propertyData, {
      params: {
        predictionMonths: 12,
        includeModels: 'sma,arima,regression',
        visualizationType: 'comprehensive'
      }
    });
    
    const { historical, predictions, insights } = response.data.data;
    console.log('Current trend:', insights.current_trend);
    console.log('Price direction:', insights.price_direction);
    return response.data;
  } catch (error) {
    console.error('Analysis failed:', error.response?.data);
  }
};

// Property comparison
const compareProperties = async (properties) => {
  try {
    const response = await axios.post('/api/price-trends/compare', {
      properties
    });
    
    const { comparison_insights } = response.data.data;
    console.log('Best performing property:', comparison_insights.best_performing);
    return response.data;
  } catch (error) {
    console.error('Comparison failed:', error.response?.data);
  }
};

// Usage
const property1 = {
  city: 'Mumbai',
  bhk: 2,
  sizeInSqft: 1200,
  propertyType: 'apartment'
};

const property2 = {
  city: 'Delhi', 
  bhk: 3,
  sizeInSqft: 1500,
  propertyType: 'house'
};

// Analyze single property
analyzePriceTrend(property1);

// Compare properties
compareProperties([property1, property2]);
```

### Python

```python
import requests
import json

class PriceTrendClient:
    def __init__(self, base_url):
        self.base_url = base_url
        
    def analyze_trend(self, property_data, prediction_months=12):
        """Get comprehensive price trend analysis"""
        url = f"{self.base_url}/api/price-trends/analysis"
        params = {
            'predictionMonths': prediction_months,
            'includeModels': 'sma,arima,sarima,regression'
        }
        
        response = requests.post(url, json=property_data, params=params)
        return response.json()
    
    def get_investment_recommendations(self, property_data):
        """Get investment recommendations"""
        url = f"{self.base_url}/api/price-trends/investment"
        response = requests.post(url, json=property_data)
        return response.json()
    
    def compare_properties(self, properties):
        """Compare multiple properties"""
        url = f"{self.base_url}/api/price-trends/compare"
        data = {'properties': properties}
        response = requests.post(url, json=data)
        return response.json()

# Usage
client = PriceTrendClient('http://localhost:3000')

property_data = {
    'city': 'Mumbai',
    'bhk': 2,
    'sizeInSqft': 1200,
    'propertyType': 'apartment',
    'state': 'Maharashtra'
}

# Get trend analysis
analysis = client.analyze_trend(property_data, prediction_months=18)
print(f"Trend: {analysis['data']['insights']['current_trend']}")
print(f"Direction: {analysis['data']['insights']['price_direction']}")

# Get investment recommendations
recommendations = client.get_investment_recommendations(property_data)
for rec in recommendations['data']['recommendations']:
    print(f"Action: {rec['action']} - {rec['reason']}")
```

### Chart.js Visualization Example

```javascript
// Using the visualization endpoint data with Chart.js
const createTrendChart = async (propertyData) => {
  const response = await axios.post('/api/price-trends/visualization', propertyData);
  const { chartData, chartConfig } = response.data.data.visualization;
  
  const ctx = document.getElementById('trendChart').getContext('2d');
  
  const chart = new Chart(ctx, {
    type: 'line',
    data: {
      datasets: [
        {
          label: 'Historical Prices',
          data: chartData.historical.map(d => ({
            x: d.date,
            y: d.price
          })),
          borderColor: chartConfig.colors.historical,
          backgroundColor: 'transparent',
          fill: false
        },
        {
          label: 'Ensemble Forecast',
          data: chartData.ensemble_predictions.map(d => ({
            x: d.date,
            y: d.price
          })),
          borderColor: chartConfig.colors.ensemble,
          backgroundColor: 'transparent',
          fill: false,
          borderDash: [5, 5]
        },
        // Add confidence bands if available
        ...(chartConfig.showConfidenceBands ? [{
          label: 'Confidence Band',
          data: chartData.ensemble_predictions.map(d => d.confidence_upper),
          borderColor: 'transparent',
          backgroundColor: chartConfig.colors.confidence,
          fill: '+1'
        }] : [])
      ]
    },
    options: {
      responsive: true,
      scales: {
        x: {
          type: 'time',
          time: {
            unit: 'month'
          }
        },
        y: {
          title: {
            display: true,
            text: 'Price (₹ Lakhs)'
          }
        }
      },
      plugins: {
        title: {
          display: true,
          text: 'Property Price Trend Analysis'
        }
      }
    }
  });
  
  return chart;
};
```

## Model Details

### Simple Moving Average (SMA)
- **Purpose**: Smooth price volatility and identify basic trends
- **Periods**: 3, 6, and 12 months
- **Best for**: Short-term trend identification
- **Speed**: Very fast

### ARIMA (AutoRegressive Integrated Moving Average)
- **Purpose**: Medium-term forecasting with trend analysis
- **Parameters**: p=2, d=1, q=2 (configurable)
- **Best for**: Properties with clear trends
- **Speed**: Medium

### SARIMA (Seasonal ARIMA)
- **Purpose**: Long-term forecasting with seasonal patterns
- **Parameters**: (2,1,2)(1,1,1,12) - includes seasonal components
- **Best for**: Properties with cyclical patterns
- **Speed**: Slower but most accurate

### Polynomial Regression
- **Purpose**: Feature-based forecasting with time and seasonal components
- **Features**: Time trend, quadratic trend, annual/semi-annual seasonality
- **Best for**: Properties with complex trend patterns
- **Speed**: Fast

## Error Handling

The service provides comprehensive error handling with detailed messages:

```json
{
  "success": false,
  "error": "Property data is required",
  "message": "Please provide property information for trend analysis",
  "fallback": {
    // Simplified analysis when main analysis fails
  }
}
```

Common error scenarios:
- Missing property data
- Invalid parameters
- Model calculation failures
- Service unavailability

## Performance Considerations

- **Quick Summary**: ~100-200ms response time
- **Comprehensive Analysis**: ~500-1000ms response time
- **Property Comparison**: ~200-500ms per property
- **Caching**: Results are cached for similar requests
- **Rate Limiting**: Consider implementing rate limiting for production

## Integration Tips

1. **Start Simple**: Use the `/summary` endpoint for basic needs
2. **Progress to Comprehensive**: Use `/analysis` for detailed insights
3. **Optimize Visualizations**: Use `/visualization` endpoint for chart data
4. **Cache Results**: Cache analysis results to improve performance
5. **Handle Failures Gracefully**: Always check the `success` field and handle fallback data
6. **Monitor Performance**: Use the `/health` endpoint for monitoring

This service provides a robust foundation for real estate price trend analysis and can be easily integrated into larger property valuation systems.
