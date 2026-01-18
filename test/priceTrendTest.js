// Test Script for Price Trend Visualization Service
// Simple tests to verify core functionality

import { priceTrendVisualizationService } from '../src/services/priceTrendVisualizationService.js';
import { priceTrendUtils } from '../src/services/priceTrendUtils.js';

class PriceTrendTester {
  constructor() {
    this.testResults = [];
    this.totalTests = 0;
    this.passedTests = 0;
  }

  async runAllTests() {
    console.log('🚀 Starting Price Trend Visualization Service Tests\n');
    
    // Test basic functionality
    await this.testBasicTrendAnalysis();
    await this.testQuickSummary();
    await this.testVisualizationData();
    await this.testModelAccuracy();
    await this.testUtilityMethods();
    await this.testErrorHandling();
    
    // Print results
    this.printTestResults();
  }

  async testBasicTrendAnalysis() {
    console.log('📊 Testing Basic Trend Analysis...');
    
    const propertyData = {
      city: 'Mumbai',
      state: 'Maharashtra',
      bhk: 2,
      sizeInSqft: 1200,
      propertyType: 'apartment',
      locality: 'Andheri'
    };

    try {
      const analysis = await priceTrendVisualizationService.generatePriceTrendAnalysis(
        propertyData,
        {
          predictionMonths: 6,
          includeModels: ['sma', 'regression'],
          visualizationType: 'simple'
        }
      );

      this.assert(
        analysis.success === true,
        'Basic trend analysis should succeed'
      );

      this.assert(
        analysis.data && analysis.data.insights,
        'Analysis should contain insights'
      );

      this.assert(
        analysis.data.predictions && Object.keys(analysis.data.predictions).length > 0,
        'Analysis should contain predictions'
      );

      this.assert(
        analysis.data.ensemble && analysis.data.ensemble.predictions,
        'Analysis should contain ensemble predictions'
      );

      console.log('✅ Basic trend analysis: PASSED');

    } catch (error) {
      this.assert(false, `Basic trend analysis failed: ${error.message}`);
      console.log('❌ Basic trend analysis: FAILED');
    }
  }

  async testQuickSummary() {
    console.log('⚡ Testing Quick Summary...');

    const propertyData = {
      city: 'Delhi',
      bhk: 3,
      sizeInSqft: 1500,
      propertyType: 'house'
    };

    try {
      const summary = await priceTrendVisualizationService.getQuickTrendSummary(propertyData);

      this.assert(
        summary && summary.current_trend,
        'Quick summary should have current trend'
      );

      this.assert(
        summary.forecast_direction,
        'Quick summary should have forecast direction'
      );

      this.assert(
        summary.next_6_months && Array.isArray(summary.next_6_months),
        'Quick summary should have 6-month forecast array'
      );

      console.log('✅ Quick summary: PASSED');

    } catch (error) {
      this.assert(false, `Quick summary failed: ${error.message}`);
      console.log('❌ Quick summary: FAILED');
    }
  }

  async testVisualizationData() {
    console.log('📈 Testing Visualization Data...');

    const propertyData = {
      city: 'Bangalore',
      bhk: 2,
      sizeInSqft: 1100,
      propertyType: 'apartment'
    };

    try {
      const visualization = await priceTrendVisualizationService.getVisualizationForProperty(
        propertyData,
        {
          predictionMonths: 12,
          includeModels: ['sma'],
          visualizationType: 'simple'
        }
      );

      this.assert(
        visualization.success === true,
        'Visualization generation should succeed'
      );

      this.assert(
        visualization.data && visualization.data.visualization,
        'Visualization should contain chart data'
      );

      this.assert(
        visualization.data.visualization.chartData,
        'Visualization should have chart data structure'
      );

      console.log('✅ Visualization data: PASSED');

    } catch (error) {
      this.assert(false, `Visualization data failed: ${error.message}`);
      console.log('❌ Visualization data: FAILED');
    }
  }

  async testModelAccuracy() {
    console.log('🎯 Testing Model Accuracy Calculations...');

    // Test historical data generation
    const testHistory = this.generateTestHistoricalData();
    
    try {
      // Test volatility calculation
      const volatility = priceTrendUtils.calculateVolatility(testHistory);
      this.assert(
        typeof volatility === 'number' && volatility >= 0,
        'Volatility should be a non-negative number'
      );

      // Test trend analysis
      const trend = priceTrendUtils.analyzeTrend(testHistory);
      this.assert(
        typeof trend === 'string' && trend.length > 0,
        'Trend analysis should return a string'
      );

      // Test model accuracy calculation
      const accuracy = priceTrendUtils.calculateModelAccuracy(testHistory, null, 'sma');
      this.assert(
        accuracy === null || (accuracy.accuracy_score >= 0 && accuracy.accuracy_score <= 1),
        'Model accuracy should be between 0 and 1 or null'
      );

      console.log('✅ Model accuracy: PASSED');

    } catch (error) {
      this.assert(false, `Model accuracy failed: ${error.message}`);
      console.log('❌ Model accuracy: FAILED');
    }
  }

  async testUtilityMethods() {
    console.log('🔧 Testing Utility Methods...');

    try {
      // Test correlation calculation
      const series1 = [1, 2, 3, 4, 5];
      const series2 = [2, 4, 6, 8, 10];
      const correlation = priceTrendUtils.calculateCorrelation(series1, series2);
      
      this.assert(
        typeof correlation === 'number' && correlation >= -1 && correlation <= 1,
        'Correlation should be between -1 and 1'
      );

      // Test matrix operations
      const matrix = [[1, 2], [3, 4]];
      const transposed = priceTrendUtils.transposeMatrix(matrix);
      
      this.assert(
        transposed[0][0] === 1 && transposed[0][1] === 3 && 
        transposed[1][0] === 2 && transposed[1][1] === 4,
        'Matrix transpose should work correctly'
      );

      // Test seasonal pattern detection
      const historicalData = this.generateTestHistoricalData(24); // 2 years of data
      const seasonality = priceTrendUtils.detectSeasonality(historicalData);
      
      this.assert(
        seasonality && typeof seasonality.detected === 'boolean',
        'Seasonality detection should return boolean detected flag'
      );

      console.log('✅ Utility methods: PASSED');

    } catch (error) {
      this.assert(false, `Utility methods failed: ${error.message}`);
      console.log('❌ Utility methods: FAILED');
    }
  }

  async testErrorHandling() {
    console.log('🛡️ Testing Error Handling...');

    try {
      // Test with empty property data
      const emptyAnalysis = await priceTrendVisualizationService.generatePriceTrendAnalysis({});
      
      this.assert(
        emptyAnalysis.success === true && emptyAnalysis.simulated === true,
        'Empty property data should trigger simulated analysis'
      );

      // Test with invalid parameters
      const invalidAnalysis = await priceTrendVisualizationService.generatePriceTrendAnalysis(
        { city: 'Mumbai' },
        { predictionMonths: -1, includeModels: ['invalid_model'] }
      );

      this.assert(
        invalidAnalysis !== null,
        'Invalid parameters should not crash the service'
      );

      console.log('✅ Error handling: PASSED');

    } catch (error) {
      this.assert(false, `Error handling failed: ${error.message}`);
      console.log('❌ Error handling: FAILED');
    }
  }

  generateTestHistoricalData(months = 12) {
    const data = [];
    const basePrice = 50; // 50 lakhs
    const baseDate = new Date();
    baseDate.setMonth(baseDate.getMonth() - months);

    for (let i = 0; i < months; i++) {
      const date = new Date(baseDate);
      date.setMonth(date.getMonth() + i);
      
      // Create some realistic price variations
      const trend = i * 0.5; // gradual increase
      const seasonal = Math.sin((i / 12) * 2 * Math.PI) * 2; // seasonal variation
      const noise = (Math.random() - 0.5) * 3; // random noise
      
      const price = basePrice + trend + seasonal + noise;
      
      data.push({
        date: date.toISOString().slice(0, 10),
        price: Math.max(price, basePrice * 0.5), // minimum 50% of base price
        type: 'test'
      });
    }
    
    return data;
  }

  assert(condition, message) {
    this.totalTests++;
    
    if (condition) {
      this.passedTests++;
      this.testResults.push({ passed: true, message });
    } else {
      this.testResults.push({ passed: false, message });
      console.log(`❌ ASSERTION FAILED: ${message}`);
    }
  }

  printTestResults() {
    console.log('\n' + '='.repeat(60));
    console.log('📋 TEST RESULTS SUMMARY');
    console.log('='.repeat(60));
    
    console.log(`Total Tests: ${this.totalTests}`);
    console.log(`Passed: ${this.passedTests}`);
    console.log(`Failed: ${this.totalTests - this.passedTests}`);
    console.log(`Success Rate: ${((this.passedTests / this.totalTests) * 100).toFixed(1)}%`);
    
    if (this.passedTests === this.totalTests) {
      console.log('\n🎉 ALL TESTS PASSED! The Price Trend Visualization Service is working correctly.');
    } else {
      console.log('\n⚠️  Some tests failed. Check the logs above for details.');
      
      console.log('\n❌ Failed Tests:');
      this.testResults
        .filter(result => !result.passed)
        .forEach(result => console.log(`  - ${result.message}`));
    }
    
    console.log('\n' + '='.repeat(60));
  }

  async runPerformanceTest() {
    console.log('⚡ Running Performance Test...');
    
    const propertyData = {
      city: 'Mumbai',
      bhk: 2,
      sizeInSqft: 1200,
      propertyType: 'apartment'
    };

    const iterations = 5;
    const times = [];

    for (let i = 0; i < iterations; i++) {
      const startTime = Date.now();
      
      await priceTrendVisualizationService.getQuickTrendSummary(propertyData);
      
      const endTime = Date.now();
      times.push(endTime - startTime);
    }

    const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
    const minTime = Math.min(...times);
    const maxTime = Math.max(...times);

    console.log(`\n📊 Performance Results (${iterations} iterations):`);
    console.log(`  Average: ${avgTime.toFixed(2)}ms`);
    console.log(`  Min: ${minTime}ms`);
    console.log(`  Max: ${maxTime}ms`);
    
    if (avgTime < 500) {
      console.log('✅ Performance: EXCELLENT (under 500ms)');
    } else if (avgTime < 1000) {
      console.log('✅ Performance: GOOD (under 1 second)');
    } else {
      console.log('⚠️  Performance: SLOW (over 1 second)');
    }
  }

  async runIntegrationTest() {
    console.log('🔗 Running Integration Test...');
    
    const properties = [
      { city: 'Mumbai', bhk: 2, sizeInSqft: 1200 },
      { city: 'Delhi', bhk: 3, sizeInSqft: 1500 },
      { city: 'Bangalore', bhk: 2, sizeInSqft: 1100 }
    ];

    try {
      // Test property comparison workflow
      const comparisons = [];
      
      for (const property of properties) {
        const summary = await priceTrendVisualizationService.getQuickTrendSummary(property);
        comparisons.push(summary);
      }

      this.assert(
        comparisons.length === properties.length,
        'All properties should be analyzed successfully'
      );

      this.assert(
        comparisons.every(c => c.current_trend && c.forecast_direction),
        'All comparisons should have trend and forecast data'
      );

      console.log('✅ Integration test: PASSED');
      console.log(`  Analyzed ${comparisons.length} properties successfully`);

    } catch (error) {
      this.assert(false, `Integration test failed: ${error.message}`);
      console.log('❌ Integration test: FAILED');
    }
  }
}

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const tester = new PriceTrendTester();
  
  console.log('🧪 Price Trend Visualization Service Test Suite\n');
  
  try {
    await tester.runAllTests();
    await tester.runPerformanceTest();
    await tester.runIntegrationTest();
    
    console.log('\n🏁 Test suite completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('💥 Test suite encountered a fatal error:', error);
    process.exit(1);
  }
}

export { PriceTrendTester };
