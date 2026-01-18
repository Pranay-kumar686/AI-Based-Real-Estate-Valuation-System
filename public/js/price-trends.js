// Price Trends Interactive JavaScript
// Dynamic functionality for real estate price trend analysis

class PriceTrendAnalyzer {
    constructor() {
        this.chart = null;
        this.accuracyChart = null;
        this.currentData = null;
        this.isAnalyzing = false;
        
        // API configuration
        this.apiBaseUrl = window.location.origin; // Adjust as needed
        this.apiEndpoint = '/api/price-trends';
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupFormValidation();
        this.setupTooltips();
        this.loadSampleData();
    }

    setupEventListeners() {
        // Form submission
        document.getElementById('property-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.analyzeTrends();
        });

        // Chart type toggle
        document.querySelectorAll('input[name="chartType"]').forEach(radio => {
            radio.addEventListener('change', () => {
                if (this.currentData) {
                    this.updateChart();
                }
            });
        });

        // City state auto-selection
        document.getElementById('city').addEventListener('change', (e) => {
            this.autoSelectState(e.target.value);
        });

        // Reset button
        window.resetForm = () => {
            this.resetForm();
        };
    }

    setupFormValidation() {
        const form = document.getElementById('property-form');
        const inputs = form.querySelectorAll('input[required], select[required]');
        
        inputs.forEach(input => {
            input.addEventListener('blur', () => {
                this.validateField(input);
            });
            
            input.addEventListener('input', () => {
                this.clearFieldError(input);
            });
        });
    }

    setupTooltips() {
        // Initialize Bootstrap tooltips if needed
        const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        if (window.bootstrap) {
            tooltipTriggerList.map(function (tooltipTriggerEl) {
                return new bootstrap.Tooltip(tooltipTriggerEl);
            });
        }
    }

    autoSelectState(city) {
        const stateMap = {
            'Mumbai': 'Maharashtra',
            'Pune': 'Maharashtra',
            'Delhi': 'Delhi',
            'Bangalore': 'Karnataka',
            'Hyderabad': 'Telangana',
            'Chennai': 'Tamil Nadu',
            'Gurugram': 'Haryana',
            'Noida': 'Uttar Pradesh'
        };
        
        const stateSelect = document.getElementById('state');
        if (stateMap[city]) {
            stateSelect.value = stateMap[city];
        }
    }

    validateField(field) {
        const value = field.value.trim();
        
        if (field.hasAttribute('required') && !value) {
            this.showFieldError(field, 'This field is required');
            return false;
        }
        
        if (field.type === 'number') {
            const numValue = parseFloat(value);
            const min = parseFloat(field.getAttribute('min'));
            const max = parseFloat(field.getAttribute('max'));
            
            if (isNaN(numValue)) {
                this.showFieldError(field, 'Please enter a valid number');
                return false;
            }
            
            if (min && numValue < min) {
                this.showFieldError(field, `Value must be at least ${min}`);
                return false;
            }
            
            if (max && numValue > max) {
                this.showFieldError(field, `Value must be no more than ${max}`);
                return false;
            }
        }
        
        this.clearFieldError(field);
        return true;
    }

    showFieldError(field, message) {
        this.clearFieldError(field);
        field.classList.add('is-invalid');
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'invalid-feedback';
        errorDiv.textContent = message;
        
        field.parentNode.appendChild(errorDiv);
    }

    clearFieldError(field) {
        field.classList.remove('is-invalid');
        const errorDiv = field.parentNode.querySelector('.invalid-feedback');
        if (errorDiv) {
            errorDiv.remove();
        }
    }

    async analyzeTrends() {
        if (this.isAnalyzing) return;
        
        // Validate form
        if (!this.validateForm()) {
            return;
        }
        
        this.isAnalyzing = true;
        this.showLoadingState();
        
        try {
            // Collect form data
            const propertyData = this.collectFormData();
            const options = this.collectAnalysisOptions();
            
            // Call API
            const result = await this.callTrendAPI(propertyData, options);
            
            if (result.success) {
                this.currentData = result.data;
                this.showResults(result.data);
                this.animateResults();
            } else {
                this.showError(result.error || 'Analysis failed');
            }
            
        } catch (error) {
            console.error('Analysis error:', error);
            this.showError('Unable to connect to analysis service');
        } finally {
            this.isAnalyzing = false;
            this.hideLoadingState();
        }
    }

    validateForm() {
        const form = document.getElementById('property-form');
        const requiredFields = form.querySelectorAll('input[required], select[required]');
        let isValid = true;
        
        requiredFields.forEach(field => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });
        
        return isValid;
    }

    collectFormData() {
        return {
            city: document.getElementById('city').value,
            state: document.getElementById('state').value,
            bhk: parseInt(document.getElementById('bhk').value),
            sizeInSqft: parseInt(document.getElementById('sizeInSqft').value),
            propertyType: document.getElementById('propertyType').value,
            locality: document.getElementById('locality').value || undefined
        };
    }

    collectAnalysisOptions() {
        return {
            predictionMonths: parseInt(document.getElementById('predictionMonths').value),
            includeModels: document.getElementById('models').value.split(','),
            visualizationType: 'comprehensive'
        };
    }

    async callTrendAPI(propertyData, options) {
        try {
            const response = await axios.post(`${this.apiEndpoint}/analysis`, propertyData, {
                params: options,
                timeout: 30000
            });
            
            return response.data;
            
        } catch (error) {
            if (error.response) {
                return error.response.data;
            } else if (error.code === 'ECONNABORTED') {
                return { success: false, error: 'Request timeout. Please try again.' };
            } else {
                // Fallback to simulated data for demo purposes
                console.warn('API not available, using simulated data');
                return await this.generateSimulatedData(propertyData, options);
            }
        }
    }

    async generateSimulatedData(propertyData, options) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const currentPrice = this.estimateCurrentPrice(propertyData);
        const historicalData = this.generateHistoricalData(currentPrice, 24);
        const predictions = this.generatePredictions(currentPrice, options.predictionMonths);
        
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
                    current_trend: this.randomChoice(['increasing', 'stable', 'decreasing']),
                    price_direction: this.randomChoice(['bullish', 'neutral', 'bearish']),
                    volatility: 0.08 + Math.random() * 0.12,
                    market_phase: this.randomChoice(['bull_market', 'stable_market', 'transitional_market']),
                    risk_assessment: {
                        level: this.randomChoice(['low', 'medium', 'high']),
                        score: Math.random(),
                        factors: ['Market volatility within normal range'],
                        recommendations: ['Regular monitoring recommended']
                    },
                    investment_timing: {
                        recommendation: this.randomChoice(['good_buy', 'wait', 'neutral']),
                        reasoning: ['Market conditions favorable'],
                        confidence: 0.7,
                        market_phase: 'stable_market'
                    },
                    recommendations: this.generateRecommendations(),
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
    }

    estimateCurrentPrice(propertyData) {
        const basePrices = {
            'Mumbai': 80, 'Delhi': 65, 'Bangalore': 55, 'Hyderabad': 45,
            'Chennai': 40, 'Pune': 50, 'Gurugram': 70, 'Noida': 35
        };
        
        const basePrice = basePrices[propertyData.city] || 40;
        const bhkMultiplier = propertyData.bhk * 15;
        const sizeMultiplier = (propertyData.sizeInSqft / 1000) * 20;
        
        return Math.round((basePrice + bhkMultiplier + sizeMultiplier) * 100) / 100;
    }

    generateHistoricalData(currentPrice, months) {
        const data = [];
        const baseDate = new Date();
        baseDate.setMonth(baseDate.getMonth() - months);
        
        for (let i = 0; i < months; i++) {
            const date = new Date(baseDate);
            date.setMonth(date.getMonth() + i);
            
            const trend = (currentPrice * 0.8) + ((currentPrice * 0.4) * (i / months));
            const seasonal = Math.sin((i / 12) * 2 * Math.PI) * (currentPrice * 0.05);
            const noise = (Math.random() - 0.5) * (currentPrice * 0.1);
            
            const price = Math.max(trend + seasonal + noise, currentPrice * 0.5);
            
            data.push({
                date: date.toISOString().slice(0, 10),
                price: Math.round(price * 100) / 100,
                type: 'historical'
            });
        }
        
        return data;
    }

    generatePredictions(currentPrice, months) {
        const predictions = [];
        const growthRate = (Math.random() - 0.3) * 0.02; // -0.6% to +1.4% monthly
        
        for (let i = 1; i <= months; i++) {
            const futurePrice = currentPrice * Math.pow(1 + growthRate, i);
            const confidence = 0.15; // 15% confidence margin
            
            predictions.push({
                month: i,
                value: Math.round(futurePrice * 100) / 100,
                confidence_lower: Math.round(futurePrice * (1 - confidence) * 100) / 100,
                confidence_upper: Math.round(futurePrice * (1 + confidence) * 100) / 100,
                date: new Date(Date.now() + i * 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
            });
        }
        
        return predictions;
    }

    generateRecommendations() {
        const recommendations = [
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
        ];
        
        return recommendations;
    }

    randomChoice(array) {
        return array[Math.floor(Math.random() * array.length)];
    }

    showLoadingState() {
        document.getElementById('property-input-section').style.display = 'none';
        document.getElementById('results-section').classList.add('d-none');
        document.getElementById('error-section').classList.add('d-none');
        document.getElementById('loading-section').classList.remove('d-none');
        
        // Animate progress bar
        this.animateProgressBar();
    }

    hideLoadingState() {
        document.getElementById('loading-section').classList.add('d-none');
        document.getElementById('property-input-section').style.display = 'block';
    }

    animateProgressBar() {
        const progressBar = document.getElementById('progress-bar');
        let progress = 0;
        
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress > 95) progress = 95;
            
            progressBar.style.width = progress + '%';
            
            if (!this.isAnalyzing) {
                progressBar.style.width = '100%';
                clearInterval(interval);
            }
        }, 200);
    }

    showResults(data) {
        document.getElementById('results-section').classList.remove('d-none');
        
        // Update summary cards
        this.updateSummaryCards(data.insights);
        
        // Create main chart
        this.createMainChart(data.visualization);
        
        // Update recommendations
        this.updateRecommendations(data.insights);
        
        // Update investment timing
        this.updateInvestmentTiming(data.insights.investment_timing);
        
        // Update seasonal analysis
        this.updateSeasonalAnalysis(data.insights.seasonal_patterns);
        
        // Update forecast table
        this.updateForecastTable(data.ensemble.predictions);
        
        // Create model accuracy chart
        this.createModelAccuracyChart(data.predictions);
        
        // Show simulated data notice if applicable
        if (data.simulated) {
            this.showSimulatedDataNotice();
        }
    }

    updateSummaryCards(insights) {
        document.getElementById('current-trend').textContent = 
            this.formatTrendText(insights.current_trend);
        document.getElementById('price-direction').textContent = 
            this.formatDirectionText(insights.price_direction);
        document.getElementById('risk-level').textContent = 
            this.formatRiskText(insights.risk_assessment.level);
        document.getElementById('market-phase').textContent = 
            this.formatPhaseText(insights.market_phase);
    }

    createMainChart(visualizationData) {
        const ctx = document.getElementById('price-trend-chart').getContext('2d');
        
        if (this.chart) {
            this.chart.destroy();
        }
        
        const chartType = document.querySelector('input[name="chartType"]:checked').id === 'area-chart' ? 'line' : 'line';
        const isAreaChart = document.querySelector('input[name="chartType"]:checked').id === 'area-chart';
        
        const datasets = [
            {
                label: 'Historical Prices',
                data: visualizationData.chartData.historical.map(d => ({
                    x: d.date,
                    y: d.price
                })),
                borderColor: '#0d6efd',
                backgroundColor: isAreaChart ? 'rgba(13, 110, 253, 0.1)' : 'transparent',
                fill: isAreaChart,
                tension: 0.4,
                pointRadius: 3,
                pointHoverRadius: 6
            },
            {
                label: 'Forecast',
                data: visualizationData.chartData.ensemble_predictions.map(d => ({
                    x: d.date,
                    y: d.value
                })),
                borderColor: '#dc3545',
                backgroundColor: isAreaChart ? 'rgba(220, 53, 69, 0.1)' : 'transparent',
                borderDash: [5, 5],
                fill: false,
                tension: 0.4,
                pointRadius: 3,
                pointHoverRadius: 6
            }
        ];
        
        // Add confidence band if available
        if (visualizationData.chartData.ensemble_predictions[0]?.confidence_upper) {
            datasets.push({
                label: 'Confidence Band',
                data: visualizationData.chartData.ensemble_predictions.map(d => d.confidence_upper),
                borderColor: 'transparent',
                backgroundColor: 'rgba(220, 53, 69, 0.2)',
                fill: '+1',
                pointRadius: 0
            });
            
            datasets.push({
                label: 'Confidence Band Lower',
                data: visualizationData.chartData.ensemble_predictions.map(d => d.confidence_lower),
                borderColor: 'transparent',
                backgroundColor: 'transparent',
                fill: false,
                pointRadius: 0
            });
        }
        
        this.chart = new Chart(ctx, {
            type: chartType,
            data: { datasets },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Property Price Trend Analysis',
                        font: { size: 16, weight: 'bold' }
                    },
                    legend: {
                        position: 'top',
                        labels: {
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
                            text: 'Date'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Price (₹ Lakhs)'
                        },
                        beginAtZero: false
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                elements: {
                    point: {
                        hoverBackgroundColor: '#fff',
                        hoverBorderWidth: 2
                    }
                }
            }
        });
    }

    updateChart() {
        if (this.currentData && this.chart) {
            this.createMainChart(this.currentData.visualization);
        }
    }

    createModelAccuracyChart(predictions) {
        const ctx = document.getElementById('model-accuracy-chart').getContext('2d');
        
        if (this.accuracyChart) {
            this.accuracyChart.destroy();
        }
        
        const modelNames = Object.keys(predictions || {}).filter(key => key !== 'ensemble');
        const accuracyData = modelNames.map(model => ({
            model: model.toUpperCase(),
            accuracy: 0.7 + Math.random() * 0.25 // Simulated accuracy scores
        }));
        
        this.accuracyChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: accuracyData.map(d => d.model),
                datasets: [{
                    label: 'Model Accuracy',
                    data: accuracyData.map(d => d.accuracy),
                    backgroundColor: [
                        'rgba(13, 110, 253, 0.8)',
                        'rgba(25, 135, 84, 0.8)',
                        'rgba(255, 193, 7, 0.8)',
                        'rgba(220, 53, 69, 0.8)'
                    ],
                    borderColor: [
                        '#0d6efd',
                        '#198754',
                        '#ffc107',
                        '#dc3545'
                    ],
                    borderWidth: 2,
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 1,
                        ticks: {
                            callback: function(value) {
                                return (value * 100).toFixed(0) + '%';
                            }
                        },
                        title: {
                            display: true,
                            text: 'Accuracy Score'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Models'
                        }
                    }
                }
            }
        });
    }

    updateRecommendations(insights) {
        const container = document.getElementById('recommendations-list');
        container.innerHTML = '';
        
        if (!insights.recommendations || insights.recommendations.length === 0) {
            container.innerHTML = '<p class="text-muted">No specific recommendations available.</p>';
            return;
        }
        
        insights.recommendations.forEach(rec => {
            const item = document.createElement('div');
            item.className = `recommendation-item ${rec.priority}-priority`;
            
            const priorityIcon = this.getPriorityIcon(rec.priority);
            const actionText = this.formatActionText(rec.action);
            
            item.innerHTML = `
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <h6 class="mb-1">
                            ${priorityIcon} ${actionText}
                            <span class="badge bg-${this.getPriorityColor(rec.priority)} ms-2">
                                ${rec.priority.toUpperCase()}
                            </span>
                        </h6>
                        <p class="mb-0 text-muted">${rec.reason}</p>
                    </div>
                    <div class="text-end">
                        <small class="text-uppercase fw-bold">${rec.type}</small>
                    </div>
                </div>
            `;
            
            container.appendChild(item);
        });
    }

    updateInvestmentTiming(timing) {
        const container = document.getElementById('investment-timing');
        
        if (!timing) {
            container.innerHTML = '<p class="text-muted">No timing information available.</p>';
            return;
        }
        
        const timingClass = timing.recommendation.replace('_', '-');
        const timingIcon = this.getTimingIcon(timing.recommendation);
        const timingText = this.formatTimingText(timing.recommendation);
        
        container.innerHTML = `
            <div class="timing-recommendation ${timingClass}">
                <div class="mb-3">
                    ${timingIcon}
                </div>
                <h5 class="mb-2">${timingText}</h5>
                <div class="mb-3">
                    <div class="progress" style="height: 8px;">
                        <div class="progress-bar" style="width: ${timing.confidence * 100}%"></div>
                    </div>
                    <small class="text-muted">Confidence: ${(timing.confidence * 100).toFixed(0)}%</small>
                </div>
                <ul class="list-unstyled mb-0">
                    ${timing.reasoning.map(reason => `<li><small>• ${reason}</small></li>`).join('')}
                </ul>
            </div>
        `;
    }

    updateSeasonalAnalysis(patterns) {
        const container = document.getElementById('seasonal-analysis');
        
        if (!patterns) {
            container.innerHTML = '<p class="text-muted">No seasonal patterns detected.</p>';
            return;
        }
        
        container.innerHTML = `
            <div class="seasonal-pattern">
                <div>
                    <strong>Pattern Detected:</strong> ${patterns.detected ? 'Yes' : 'No'}
                </div>
                ${patterns.detected ? `
                    <div class="pattern-strength">
                        <div class="pattern-strength-fill" style="width: ${patterns.strength * 100}%"></div>
                    </div>
                ` : ''}
            </div>
            
            ${patterns.detected ? `
                <div class="seasonal-pattern">
                    <div>
                        <strong>Period:</strong> ${patterns.period} months
                    </div>
                    <div>
                        <strong>Strength:</strong> ${(patterns.strength * 100).toFixed(0)}%
                    </div>
                </div>
                
                <div class="seasonal-pattern">
                    <div>
                        <strong>Pattern Type:</strong> ${this.formatPatternText(patterns.pattern)}
                    </div>
                </div>
            ` : ''}
        `;
    }

    updateForecastTable(predictions) {
        const tbody = document.getElementById('forecast-table-body');
        tbody.innerHTML = '';
        
        if (!predictions || predictions.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No forecast data available</td></tr>';
            return;
        }
        
        let previousValue = predictions[0]?.value;
        
        predictions.slice(0, 12).forEach((pred, index) => {
            const changePercent = index === 0 ? 0 : 
                ((pred.value - previousValue) / previousValue) * 100;
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><strong>${pred.month}</strong></td>
                <td>${this.formatDate(pred.date)}</td>
                <td>₹${pred.value.toFixed(2)} L</td>
                <td>
                    ${pred.confidence_lower ? `₹${pred.confidence_lower.toFixed(2)}L - ₹${pred.confidence_upper.toFixed(2)}L` : 'N/A'}
                </td>
                <td>
                    <span class="badge bg-${changePercent >= 0 ? 'success' : 'danger'}">
                        ${changePercent >= 0 ? '+' : ''}${changePercent.toFixed(1)}%
                    </span>
                </td>
            `;
            
            tbody.appendChild(row);
            previousValue = pred.value;
        });
    }

    showError(errorMessage) {
        document.getElementById('error-section').classList.remove('d-none');
        document.getElementById('error-message').textContent = errorMessage;
    }

    showSimulatedDataNotice() {
        const notice = document.createElement('div');
        notice.className = 'alert alert-info alert-dismissible fade show';
        notice.innerHTML = `
            <i class="fas fa-info-circle me-2"></i>
            <strong>Demo Mode:</strong> This analysis uses simulated data for demonstration purposes. 
            Connect to a real data source for actual market insights.
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        document.getElementById('results-section').prepend(notice);
    }

    animateResults() {
        // Animate summary cards
        const summaryCards = document.querySelectorAll('#summary-cards .card');
        summaryCards.forEach((card, index) => {
            setTimeout(() => {
                card.classList.add('animate-fadeIn');
            }, index * 200);
        });
        
        // Animate chart
        setTimeout(() => {
            document.querySelector('#price-trend-chart').parentElement.parentElement.classList.add('animate-slideInLeft');
        }, 800);
        
        // Animate recommendations
        setTimeout(() => {
            document.querySelector('#recommendations-list').parentElement.parentElement.classList.add('animate-slideInRight');
        }, 1200);
    }

    resetForm() {
        document.getElementById('property-form').reset();
        document.getElementById('results-section').classList.add('d-none');
        document.getElementById('error-section').classList.add('d-none');
        
        // Clear charts
        if (this.chart) {
            this.chart.destroy();
            this.chart = null;
        }
        
        if (this.accuracyChart) {
            this.accuracyChart.destroy();
            this.accuracyChart = null;
        }
        
        this.currentData = null;
    }

    // Utility formatting methods
    formatTrendText(trend) {
        const trendMap = {
            'strongly_increasing': 'Strong Up',
            'increasing': 'Increasing',
            'stable': 'Stable',
            'decreasing': 'Decreasing',
            'strongly_decreasing': 'Strong Down'
        };
        return trendMap[trend] || trend;
    }

    formatDirectionText(direction) {
        const directionMap = {
            'strongly_bullish': 'Very Bullish',
            'bullish': 'Bullish',
            'neutral': 'Neutral',
            'bearish': 'Bearish',
            'strongly_bearish': 'Very Bearish'
        };
        return directionMap[direction] || direction;
    }

    formatRiskText(risk) {
        return risk.charAt(0).toUpperCase() + risk.slice(1);
    }

    formatPhaseText(phase) {
        const phaseMap = {
            'bull_market': 'Bull Market',
            'bear_market': 'Bear Market',
            'stable_market': 'Stable',
            'volatile_market': 'Volatile',
            'transitional_market': 'Transitional'
        };
        return phaseMap[phase] || phase;
    }

    formatActionText(action) {
        return action.split('_').map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    }

    formatTimingText(timing) {
        const timingMap = {
            'excellent_buy': 'Excellent Time to Buy',
            'good_buy': 'Good Time to Buy',
            'neutral': 'Neutral Timing',
            'wait': 'Wait for Better Timing',
            'consider_selling': 'Consider Selling'
        };
        return timingMap[timing] || timing;
    }

    formatPatternText(pattern) {
        const patternMap = {
            'spring_peak': 'Spring Peak',
            'winter_peak': 'Winter Peak',
            'summer_dip': 'Summer Dip',
            'custom_seasonal': 'Custom Pattern'
        };
        return patternMap[pattern] || pattern;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            year: 'numeric' 
        });
    }

    getPriorityIcon(priority) {
        const iconMap = {
            'high': '<i class="fas fa-exclamation-triangle text-danger"></i>',
            'medium': '<i class="fas fa-info-circle text-warning"></i>',
            'low': '<i class="fas fa-check-circle text-success"></i>'
        };
        return iconMap[priority] || '<i class="fas fa-info-circle"></i>';
    }

    getPriorityColor(priority) {
        const colorMap = {
            'high': 'danger',
            'medium': 'warning',
            'low': 'success'
        };
        return colorMap[priority] || 'secondary';
    }

    getTimingIcon(timing) {
        const iconMap = {
            'excellent_buy': '<i class="fas fa-thumbs-up fa-3x"></i>',
            'good_buy': '<i class="fas fa-arrow-up fa-3x"></i>',
            'neutral': '<i class="fas fa-minus fa-3x"></i>',
            'wait': '<i class="fas fa-clock fa-3x"></i>',
            'consider_selling': '<i class="fas fa-arrow-down fa-3x"></i>'
        };
        return iconMap[timing] || '<i class="fas fa-question fa-3x"></i>';
    }

    // Load sample data for demonstration
    loadSampleData() {
        // Pre-fill form with sample data for easy testing
        setTimeout(() => {
            document.getElementById('city').value = 'Mumbai';
            document.getElementById('state').value = 'Maharashtra';
            document.getElementById('bhk').value = '2';
            document.getElementById('sizeInSqft').value = '1200';
        }, 1000);
    }
}

// Initialize the analyzer when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.priceTrendAnalyzer = new PriceTrendAnalyzer();
});

// Make Chart.js work with time axis
Chart.register({
    id: 'timeAdapter',
    beforeInit: function(chart) {
        if (chart.options.scales?.x?.type === 'time') {
            chart.options.scales.x.adapters = {
                date: {
                    locale: 'en'
                }
            };
        }
    }
});
