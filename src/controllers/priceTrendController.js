// Price Trend API Controller
// Handles HTTP requests for price trend visualization and forecasting

import { priceTrendVisualizationService } from '../services/priceTrendVisualizationService.js';

export class PriceTrendController {
  
  // Get comprehensive price trend analysis
  async getPriceTrendAnalysis(req, res) {
    try {
      const {
        predictionMonths = 12,
        includeModels = ['sma', 'arima', 'sarima', 'regression'],
        visualizationType = 'comprehensive',
        confidence = 0.95
      } = req.query;

      const propertyData = req.body;

      // Validate required property data
      if (!propertyData || Object.keys(propertyData).length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Property data is required',
          message: 'Please provide property information for trend analysis'
        });
      }

      // Generate trend analysis
      const analysis = await priceTrendVisualizationService.generatePriceTrendAnalysis(
        propertyData,
        {
          predictionMonths: parseInt(predictionMonths),
          includeModels: Array.isArray(includeModels) ? includeModels : includeModels.split(','),
          visualizationType,
          confidence: parseFloat(confidence)
        }
      );

      if (!analysis.success) {
        return res.status(500).json({
          success: false,
          error: analysis.error || 'Failed to generate price trend analysis',
          fallback: analysis.fallback
        });
      }

      res.json({
        success: true,
        data: analysis.data,
        metadata: {
          request_time: new Date().toISOString(),
          processing_time: Date.now() - req.startTime,
          api_version: '1.0'
        }
      });

    } catch (error) {
      console.error('Price trend analysis error:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error during trend analysis',
        message: error.message
      });
    }
  }

  // Get quick trend summary
  async getQuickTrendSummary(req, res) {
    try {
      const propertyData = req.body;

      if (!propertyData || Object.keys(propertyData).length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Property data is required'
        });
      }

      const summary = await priceTrendVisualizationService.getQuickTrendSummary(propertyData);

      res.json({
        success: true,
        data: summary,
        metadata: {
          request_time: new Date().toISOString(),
          processing_time: Date.now() - req.startTime
        }
      });

    } catch (error) {
      console.error('Quick trend summary error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate trend summary',
        message: error.message
      });
    }
  }

  // Get price trend visualization data
  async getPriceTrendVisualization(req, res) {
    try {
      const {
        predictionMonths = 12,
        includeModels = ['sma', 'regression'],
        visualizationType = 'simple'
      } = req.query;

      const propertyData = req.body;

      if (!propertyData) {
        return res.status(400).json({
          success: false,
          error: 'Property data is required for visualization'
        });
      }

      const visualization = await priceTrendVisualizationService.getVisualizationForProperty(
        propertyData,
        {
          predictionMonths: parseInt(predictionMonths),
          includeModels: Array.isArray(includeModels) ? includeModels : includeModels.split(','),
          visualizationType
        }
      );

      if (!visualization.success) {
        return res.status(500).json({
          success: false,
          error: visualization.error || 'Failed to generate visualization data'
        });
      }

      // Return only visualization-relevant data
      res.json({
        success: true,
        data: {
          historical: visualization.data.historical,
          predictions: visualization.data.predictions,
          ensemble: visualization.data.ensemble,
          visualization: visualization.data.visualization,
          summary: visualization.data.visualization.summary
        },
        metadata: {
          request_time: new Date().toISOString(),
          chart_config: visualization.data.visualization.chartConfig
        }
      });

    } catch (error) {
      console.error('Visualization generation error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate price trend visualization',
        message: error.message
      });
    }
  }

  // Get trend insights only
  async getTrendInsights(req, res) {
    try {
      const { predictionMonths = 6 } = req.query;
      const propertyData = req.body;

      if (!propertyData) {
        return res.status(400).json({
          success: false,
          error: 'Property data is required'
        });
      }

      const analysis = await priceTrendVisualizationService.generatePriceTrendAnalysis(
        propertyData,
        {
          predictionMonths: parseInt(predictionMonths),
          includeModels: ['sma', 'regression'],
          visualizationType: 'simple'
        }
      );

      if (!analysis.success) {
        return res.status(500).json({
          success: false,
          error: analysis.error || 'Failed to generate insights'
        });
      }

      // Return only insights
      res.json({
        success: true,
        data: analysis.data.insights,
        metadata: {
          request_time: new Date().toISOString(),
          property_info: analysis.data.metadata.propertyInfo
        }
      });

    } catch (error) {
      console.error('Trend insights error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate trend insights',
        message: error.message
      });
    }
  }

  // Get investment recommendations based on trends
  async getInvestmentRecommendations(req, res) {
    try {
      const { predictionMonths = 12 } = req.query;
      const propertyData = req.body;

      if (!propertyData) {
        return res.status(400).json({
          success: false,
          error: 'Property data is required for investment analysis'
        });
      }

      const analysis = await priceTrendVisualizationService.generatePriceTrendAnalysis(
        propertyData,
        {
          predictionMonths: parseInt(predictionMonths),
          includeModels: ['sma', 'arima', 'regression'],
          visualizationType: 'comprehensive'
        }
      );

      if (!analysis.success) {
        return res.status(500).json({
          success: false,
          error: analysis.error || 'Failed to generate investment analysis'
        });
      }

      const insights = analysis.data.insights;

      // Format investment-focused response
      res.json({
        success: true,
        data: {
          recommendations: insights.recommendations,
          investment_timing: insights.investment_timing,
          risk_assessment: insights.risk_assessment,
          market_phase: insights.market_phase,
          price_direction: insights.price_direction,
          forecast_summary: {
            current_trend: insights.current_trend,
            predicted_direction: insights.price_direction,
            confidence: insights.model_consensus?.consensus_strength || 'medium',
            time_horizon: `${predictionMonths} months`
          }
        },
        metadata: {
          request_time: new Date().toISOString(),
          analysis_date: analysis.data.metadata.analysisDate,
          models_used: analysis.data.metadata.modelsUsed
        }
      });

    } catch (error) {
      console.error('Investment recommendations error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate investment recommendations',
        message: error.message
      });
    }
  }

  // Get historical price patterns analysis
  async getHistoricalPatterns(req, res) {
    try {
      const propertyData = req.body;

      if (!propertyData) {
        return res.status(400).json({
          success: false,
          error: 'Property data is required for pattern analysis'
        });
      }

      const analysis = await priceTrendVisualizationService.generatePriceTrendAnalysis(
        propertyData,
        {
          predictionMonths: 3, // Short forecast for pattern focus
          includeModels: ['sma'],
          visualizationType: 'simple'
        }
      );

      if (!analysis.success) {
        return res.status(500).json({
          success: false,
          error: analysis.error || 'Failed to analyze historical patterns'
        });
      }

      res.json({
        success: true,
        data: {
          historical_data: analysis.data.historical,
          seasonal_patterns: analysis.data.insights.seasonal_patterns,
          volatility: analysis.data.insights.volatility,
          market_phase: analysis.data.insights.market_phase,
          trend_analysis: analysis.data.insights.current_trend,
          moving_averages: analysis.data.predictions.sma || null
        },
        metadata: {
          request_time: new Date().toISOString(),
          data_quality: analysis.simulated ? 'simulated' : 'historical'
        }
      });

    } catch (error) {
      console.error('Historical patterns error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to analyze historical patterns',
        message: error.message
      });
    }
  }

  // Compare multiple properties' trends
  async comparePropertyTrends(req, res) {
    try {
      const { properties } = req.body;

      if (!properties || !Array.isArray(properties) || properties.length < 2) {
        return res.status(400).json({
          success: false,
          error: 'At least 2 properties are required for comparison'
        });
      }

      if (properties.length > 5) {
        return res.status(400).json({
          success: false,
          error: 'Maximum 5 properties can be compared at once'
        });
      }

      const comparisons = [];

      // Analyze each property
      for (let i = 0; i < properties.length; i++) {
        try {
          const analysis = await priceTrendVisualizationService.getQuickTrendSummary(properties[i]);
          comparisons.push({
            property_index: i,
            property_data: properties[i],
            trend_summary: analysis
          });
        } catch (error) {
          comparisons.push({
            property_index: i,
            property_data: properties[i],
            error: `Failed to analyze property ${i + 1}: ${error.message}`
          });
        }
      }

      // Generate comparison insights
      const validComparisons = comparisons.filter(c => !c.error);
      let comparison_insights = null;

      if (validComparisons.length >= 2) {
        comparison_insights = this.generateComparisonInsights(validComparisons);
      }

      res.json({
        success: true,
        data: {
          individual_analyses: comparisons,
          comparison_insights: comparison_insights,
          summary: {
            total_properties: properties.length,
            successful_analyses: validComparisons.length,
            failed_analyses: comparisons.length - validComparisons.length
          }
        },
        metadata: {
          request_time: new Date().toISOString()
        }
      });

    } catch (error) {
      console.error('Property comparison error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to compare property trends',
        message: error.message
      });
    }
  }

  // Helper method for generating comparison insights
  generateComparisonInsights(validComparisons) {
    const trends = validComparisons.map(c => c.trend_summary.current_trend);
    const forecastDirections = validComparisons.map(c => c.trend_summary.forecast_direction);

    // Count trend patterns
    const trendCounts = {};
    trends.forEach(trend => {
      trendCounts[trend] = (trendCounts[trend] || 0) + 1;
    });

    const forecastCounts = {};
    forecastDirections.forEach(direction => {
      forecastCounts[direction] = (forecastCounts[direction] || 0) + 1;
    });

    // Identify best and worst performing properties
    const performances = validComparisons.map(c => ({
      index: c.property_index,
      trend: c.trend_summary.current_trend,
      forecast: c.trend_summary.forecast_direction,
      score: this.calculatePerformanceScore(c.trend_summary)
    }));

    performances.sort((a, b) => b.score - a.score);

    return {
      trend_distribution: trendCounts,
      forecast_distribution: forecastCounts,
      best_performing: performances[0],
      worst_performing: performances[performances.length - 1],
      market_consensus: this.determineMarketConsensus(trends, forecastDirections),
      recommendations: this.generateComparisonRecommendations(performances)
    };
  }

  calculatePerformanceScore(trendSummary) {
    const trendScores = {
      'strongly_increasing': 5,
      'increasing': 4,
      'stable': 3,
      'decreasing': 2,
      'strongly_decreasing': 1
    };

    const forecastScores = {
      'strongly_bullish': 5,
      'bullish': 4,
      'neutral': 3,
      'bearish': 2,
      'strongly_bearish': 1
    };

    const trendScore = trendScores[trendSummary.current_trend] || 3;
    const forecastScore = forecastScores[trendSummary.forecast_direction] || 3;

    return (trendScore + forecastScore) / 2;
  }

  determineMarketConsensus(trends, forecasts) {
    // Simple consensus logic
    const dominantTrend = this.findDominant(trends);
    const dominantForecast = this.findDominant(forecasts);

    let consensus = 'mixed';
    if (dominantTrend && dominantForecast) {
      if ((dominantTrend.includes('increasing') && dominantForecast.includes('bullish')) ||
          (dominantTrend.includes('decreasing') && dominantForecast.includes('bearish'))) {
        consensus = 'strong';
      } else if (dominantTrend === 'stable' || dominantForecast === 'neutral') {
        consensus = 'neutral';
      }
    }

    return {
      level: consensus,
      dominant_trend: dominantTrend,
      dominant_forecast: dominantForecast
    };
  }

  findDominant(array) {
    const counts = {};
    array.forEach(item => counts[item] = (counts[item] || 0) + 1);
    const maxCount = Math.max(...Object.values(counts));
    return Object.keys(counts).find(key => counts[key] === maxCount);
  }

  generateComparisonRecommendations(performances) {
    const recommendations = [];

    // Recommend best property
    const best = performances[0];
    recommendations.push({
      type: 'investment',
      priority: 'high',
      action: 'consider_property',
      property_index: best.index,
      reason: `Highest performance score (${best.score.toFixed(2)}) with ${best.trend} trend and ${best.forecast} forecast`
    });

    // Warn about worst property
    const worst = performances[performances.length - 1];
    if (worst.score < 2.5) {
      recommendations.push({
        type: 'risk',
        priority: 'medium',
        action: 'exercise_caution',
        property_index: worst.index,
        reason: `Lowest performance score (${worst.score.toFixed(2)}) indicates higher risk`
      });
    }

    return recommendations;
  }
}

// Export singleton instance
export const priceTrendController = new PriceTrendController();
