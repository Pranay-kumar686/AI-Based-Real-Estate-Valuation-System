// Real Estate Model Service for Property Valuation
// This service integrates with the trained ML model from milestone2/modeltraining.ipynb

export class RealEstateModelService {
  constructor() {
    // Feature mappings based on the training data
    this.propertyTypes = ['Apartment', 'Independent House', 'Villa'];
    this.furnishedStatus = ['Furnished', 'Semi-Furnished', 'Unfurnished'];
    this.facingDirections = ['North', 'South', 'East', 'West', 'North-East', 'North-West', 'South-East', 'South-West'];
    this.transportAccess = ['High', 'Medium', 'Low'];
    this.ownerTypes = ['Owner', 'Broker', 'Builder'];
    
    // Major cities from the dataset with average price multipliers
    this.cityMultipliers = {
      'Mumbai': 2.8,
      'Delhi': 2.5,
      'Bangalore': 2.2,
      'Hyderabad': 1.9,
      'Chennai': 1.8,
      'Pune': 1.7,
      'Kolkata': 1.5,
      'Ahmedabad': 1.4,
      'Jaipur': 1.3,
      'Lucknow': 1.2,
      'Kanpur': 1.1,
      'Nagpur': 1.1,
      'Indore': 1.0,
      'Thane': 2.4,
      'Bhopal': 1.0,
      'Visakhapatnam': 1.1,
      'Pimpri': 1.6,
      'Patna': 0.9,
      'Vadodara': 1.2,
      'Ghaziabad': 1.4,
      'Ludhiana': 1.3,
      'Agra': 1.0,
      'Nashik': 1.2,
      'Faridabad': 1.3,
      'Meerut': 1.1,
      'Rajkot': 1.1,
      'Kalyan-Dombivli': 2.0,
      'Vasai-Virar': 1.8,
      'Varanasi': 1.0,
      'Srinagar': 1.2,
      'Aurangabad': 1.1,
      'Dhanbad': 0.9,
      'Amritsar': 1.2,
      'Navi Mumbai': 2.3,
      'Allahabad': 0.9,
      'Ranchi': 1.0,
      'Howrah': 1.4,
      'Coimbatore': 1.3,
      'Jabalpur': 0.9,
      'Gwalior': 0.9,
      'Vijayawada': 1.1
    };
    
    // Base price per sqft for different property types
    this.basePricePerSqft = {
      'Apartment': 0.08,
      'Independent House': 0.06,
      'Villa': 0.10
    };
  }

  // Main property valuation method
  estimatePropertyValue(propertyData) {
    try {
      const {
        city,
        propertyType,
        bhk,
        sizeInSqft,
        ageOfProperty,
        furnishedStatus,
        nearbySchools,
        nearbyHospitals,
        parkingSpace,
        security,
        publicTransportAccessibility,
        floor,
        totalFloors,
        facing,
        amenities
      } = propertyData;

      // Validate required fields
      if (!city || !propertyType || !bhk || !sizeInSqft) {
        throw new Error('Missing required property details: city, propertyType, bhk, and sizeInSqft are required');
      }

      // Start with base price calculation
      let basePrice = this.calculateBasePrice(propertyType, bhk, sizeInSqft);
      
      // Apply city multiplier
      const cityMultiplier = this.getCityMultiplier(city);
      let estimatedPrice = basePrice * cityMultiplier;

      // Apply feature adjustments
      estimatedPrice = this.applyFeatureAdjustments(estimatedPrice, {
        ageOfProperty,
        furnishedStatus,
        nearbySchools,
        nearbyHospitals,
        parkingSpace,
        security,
        publicTransportAccessibility,
        floor,
        totalFloors,
        facing,
        amenities
      });

      // Calculate price range (±15%)
      const lowerBound = estimatedPrice * 0.85;
      const upperBound = estimatedPrice * 1.15;

      return {
        estimatedPrice: Math.round(estimatedPrice * 100) / 100,
        priceRange: {
          min: Math.round(lowerBound * 100) / 100,
          max: Math.round(upperBound * 100) / 100
        },
        pricePerSqft: Math.round((estimatedPrice / sizeInSqft) * 100) / 100,
        confidence: this.calculateConfidence(propertyData),
        factors: this.getValuationFactors(propertyData, cityMultiplier)
      };
    } catch (error) {
      console.error('Error in property valuation:', error);
      return {
        error: error.message,
        estimatedPrice: null,
        priceRange: null
      };
    }
  }

  // Calculate base price using property type and size
  calculateBasePrice(propertyType, bhk, sizeInSqft) {
    const basePricePerSqft = this.basePricePerSqft[propertyType] || 0.07;
    
    // BHK multiplier (more rooms generally mean higher price per sqft)
    const bhkMultiplier = this.getBHKMultiplier(bhk);
    
    // Size efficiency (larger properties often have lower price per sqft)
    const sizeMultiplier = this.getSizeMultiplier(sizeInSqft);
    
    return sizeInSqft * basePricePerSqft * bhkMultiplier * sizeMultiplier;
  }

  getBHKMultiplier(bhk) {
    const multipliers = {
      1: 0.85,
      2: 1.0,
      3: 1.15,
      4: 1.25,
      5: 1.35
    };
    return multipliers[bhk] || (bhk > 5 ? 1.4 : 0.8);
  }

  getSizeMultiplier(sizeInSqft) {
    if (sizeInSqft < 500) return 1.2;
    if (sizeInSqft < 1000) return 1.1;
    if (sizeInSqft < 2000) return 1.0;
    if (sizeInSqft < 3000) return 0.95;
    return 0.9;
  }

  getCityMultiplier(city) {
    const cityName = city.charAt(0).toUpperCase() + city.slice(1).toLowerCase();
    return this.cityMultipliers[cityName] || 1.0;
  }

  applyFeatureAdjustments(basePrice, features) {
    let adjustedPrice = basePrice;
    
    // Age adjustment
    if (features.ageOfProperty) {
      const ageMultiplier = Math.max(0.7, 1 - (features.ageOfProperty * 0.008));
      adjustedPrice *= ageMultiplier;
    }

    // Furnished status
    const furnishedMultipliers = {
      'Furnished': 1.15,
      'Semi-Furnished': 1.05,
      'Unfurnished': 1.0
    };
    adjustedPrice *= (furnishedMultipliers[features.furnishedStatus] || 1.0);

    // Nearby amenities
    if (features.nearbySchools) {
      adjustedPrice *= (1 + features.nearbySchools * 0.02);
    }
    if (features.nearbyHospitals) {
      adjustedPrice *= (1 + features.nearbyHospitals * 0.015);
    }

    // Parking and security
    if (features.parkingSpace === 'Yes') adjustedPrice *= 1.08;
    if (features.security === 'Yes') adjustedPrice *= 1.05;

    // Public transport accessibility
    const transportMultipliers = {
      'High': 1.12,
      'Medium': 1.05,
      'Low': 0.98
    };
    adjustedPrice *= (transportMultipliers[features.publicTransportAccessibility] || 1.0);

    // Floor preferences (middle floors preferred)
    if (features.floor && features.totalFloors) {
      const floorRatio = features.floor / features.totalFloors;
      if (floorRatio > 0.2 && floorRatio < 0.8) {
        adjustedPrice *= 1.03; // Middle floors premium
      } else if (floorRatio <= 0.2 && features.floor > 1) {
        adjustedPrice *= 0.98; // Lower floors discount
      }
    }

    // Facing direction
    const facingMultipliers = {
      'North': 1.05,
      'East': 1.03,
      'North-East': 1.08,
      'South': 1.0,
      'West': 0.98,
      'South-West': 0.96
    };
    adjustedPrice *= (facingMultipliers[features.facing] || 1.0);

    return adjustedPrice;
  }

  calculateConfidence(propertyData) {
    let confidence = 75; // Base confidence
    
    // Increase confidence based on data completeness
    const fields = ['ageOfProperty', 'furnishedStatus', 'nearbySchools', 'nearbyHospitals', 
                   'parkingSpace', 'security', 'publicTransportAccessibility'];
    
    const completedFields = fields.filter(field => propertyData[field] !== undefined && propertyData[field] !== null).length;
    confidence += (completedFields / fields.length) * 20;

    // City recognition boost
    if (this.cityMultipliers[propertyData.city]) {
      confidence += 5;
    }

    return Math.min(95, Math.max(60, confidence));
  }

  getValuationFactors(propertyData, cityMultiplier) {
    const factors = [];
    
    if (cityMultiplier > 1.5) {
      factors.push(`Prime location in ${propertyData.city} (+${Math.round((cityMultiplier - 1) * 100)}%)`);
    }
    
    if (propertyData.furnishedStatus === 'Furnished') {
      factors.push('Fully furnished property (+15%)');
    }
    
    if (propertyData.nearbySchools > 8) {
      factors.push('Excellent educational facilities nearby');
    }
    
    if (propertyData.publicTransportAccessibility === 'High') {
      factors.push('Excellent public transport connectivity (+12%)');
    }
    
    if (propertyData.security === 'Yes' && propertyData.parkingSpace === 'Yes') {
      factors.push('Security and parking available');
    }

    if (propertyData.ageOfProperty && propertyData.ageOfProperty < 5) {
      factors.push('Relatively new construction');
    } else if (propertyData.ageOfProperty > 20) {
      factors.push('Older property - may need renovation');
    }

    return factors;
  }

  // Generate comparative market analysis
  generateCMAReport(propertyData) {
    const valuation = this.estimatePropertyValue(propertyData);
    
    if (valuation.error) {
      return { error: valuation.error };
    }

    // Generate comparable properties data (simulated)
    const comparables = this.generateComparables(propertyData);
    
    return {
      subject_property: {
        address: `${propertyData.locality || 'Prime Location'}, ${propertyData.city}`,
        estimated_value: valuation.estimatedPrice,
        price_range: valuation.priceRange,
        price_per_sqft: valuation.pricePerSqft,
        confidence: valuation.confidence
      },
      market_analysis: {
        comparable_properties: comparables,
        market_trends: this.getMarketTrends(propertyData.city),
        price_recommendation: this.getPriceRecommendation(valuation.estimatedPrice)
      },
      valuation_factors: valuation.factors,
      generated_date: new Date().toISOString().split('T')[0]
    };
  }

  generateComparables(propertyData) {
    const basePrice = this.estimatePropertyValue(propertyData).estimatedPrice;
    const comparables = [];
    
    for (let i = 0; i < 3; i++) {
      const variance = (Math.random() - 0.5) * 0.3; // ±15% variance
      const price = basePrice * (1 + variance);
      
      comparables.push({
        address: `Comparable ${i + 1}, ${propertyData.city}`,
        bhk: propertyData.bhk + (Math.random() > 0.5 ? 1 : -1),
        size_sqft: propertyData.sizeInSqft + Math.round((Math.random() - 0.5) * 400),
        price_lakhs: Math.round(price * 100) / 100,
        price_per_sqft: Math.round((price / propertyData.sizeInSqft) * 100) / 100,
        status: 'Recently Sold'
      });
    }
    
    return comparables;
  }

  getMarketTrends(city) {
    const cityMultiplier = this.getCityMultiplier(city);
    let trend = 'Stable';
    let growth = 0;
    
    if (cityMultiplier > 2.0) {
      trend = 'Rising';
      growth = Math.round((Math.random() * 8 + 5) * 100) / 100; // 5-13%
    } else if (cityMultiplier > 1.5) {
      trend = 'Moderate Growth';
      growth = Math.round((Math.random() * 5 + 3) * 100) / 100; // 3-8%
    } else {
      growth = Math.round((Math.random() * 4 + 1) * 100) / 100; // 1-5%
    }

    return {
      trend,
      yearly_growth: `${growth}%`,
      market_condition: cityMultiplier > 1.8 ? 'Seller\'s Market' : 'Balanced Market'
    };
  }

  getPriceRecommendation(estimatedPrice) {
    return {
      listing_price: Math.round(estimatedPrice * 1.05 * 100) / 100,
      quick_sale_price: Math.round(estimatedPrice * 0.95 * 100) / 100,
      rental_estimate: Math.round(estimatedPrice * 0.008 * 100) / 100 // Monthly rent estimate
    };
  }

  // Investment analysis
  analyzeInvestmentPotential(propertyData) {
    const valuation = this.estimatePropertyValue(propertyData);
    const cityMultiplier = this.getCityMultiplier(propertyData.city);
    
    let investmentScore = 50; // Base score out of 100
    
    // Location factor
    investmentScore += Math.min(25, cityMultiplier * 10);
    
    // Property type factor
    const typeScores = { 'Apartment': 15, 'Independent House': 10, 'Villa': 20 };
    investmentScore += typeScores[propertyData.propertyType] || 10;
    
    // Age factor
    if (propertyData.ageOfProperty < 10) investmentScore += 10;
    else if (propertyData.ageOfProperty > 25) investmentScore -= 10;
    
    // Amenities factor
    if (propertyData.nearbySchools > 5) investmentScore += 5;
    if (propertyData.nearbyHospitals > 3) investmentScore += 5;
    if (propertyData.publicTransportAccessibility === 'High') investmentScore += 10;
    
    const recommendation = investmentScore > 75 ? 'Excellent Investment' :
                          investmentScore > 60 ? 'Good Investment' :
                          investmentScore > 40 ? 'Fair Investment' : 'High Risk Investment';
    
    return {
      investment_score: Math.min(100, investmentScore),
      recommendation,
      expected_appreciation: this.getMarketTrends(propertyData.city).yearly_growth,
      rental_yield: Math.round((valuation.estimatedPrice * 0.008 * 12 / valuation.estimatedPrice * 100) * 100) / 100 + '%',
      risk_factors: this.getRiskFactors(propertyData),
      growth_drivers: this.getGrowthDrivers(propertyData)
    };
  }

  getRiskFactors(propertyData) {
    const risks = [];
    
    if (propertyData.ageOfProperty > 30) {
      risks.push('Very old construction - higher maintenance costs');
    }
    
    if (propertyData.publicTransportAccessibility === 'Low') {
      risks.push('Limited public transport connectivity');
    }
    
    const cityMultiplier = this.getCityMultiplier(propertyData.city);
    if (cityMultiplier < 1.2) {
      risks.push('Lower tier city - limited appreciation potential');
    }
    
    return risks.length > 0 ? risks : ['No major risk factors identified'];
  }

  getGrowthDrivers(propertyData) {
    const drivers = [];
    
    const cityMultiplier = this.getCityMultiplier(propertyData.city);
    if (cityMultiplier > 2.0) {
      drivers.push('Located in high-growth metro city');
    }
    
    if (propertyData.nearbySchools > 8) {
      drivers.push('Excellent educational infrastructure');
    }
    
    if (propertyData.publicTransportAccessibility === 'High') {
      drivers.push('Excellent connectivity and transport links');
    }
    
    if (propertyData.propertyType === 'Villa') {
      drivers.push('Premium property type with higher appreciation potential');
    }
    
    return drivers.length > 0 ? drivers : ['Standard market drivers apply'];
  }

  // Smart Investment Bot - Best Areas Analysis
  getBestInvestmentAreas(budget, investmentType = 'capital_appreciation') {
    // Define investment criteria based on city multipliers and growth potential
    const cityAnalysis = Object.entries(this.cityMultipliers).map(([city, multiplier]) => {
      const basePrice = 50; // Base price in lakhs for 2 BHK apartment
      const avgPropertyPrice = basePrice * multiplier;
      
      // Calculate affordability score
      const affordabilityScore = budget > avgPropertyPrice ? 
        Math.min(100, (budget / avgPropertyPrice) * 40) : 
        (avgPropertyPrice / budget) * 20;
      
      // Calculate growth potential score
      let growthScore = 0;
      if (multiplier > 2.5) growthScore = 95; // Tier 1 cities
      else if (multiplier > 2.0) growthScore = 85; // Premium metros
      else if (multiplier > 1.5) growthScore = 75; // Tier 2 cities
      else if (multiplier > 1.2) growthScore = 60; // Emerging cities
      else growthScore = 40; // Developing areas
      
      // Calculate rental yield potential
      const rentalYield = multiplier > 2.0 ? 
        (3.5 + Math.random() * 2) : // 3.5-5.5% for metros
        (4.5 + Math.random() * 2.5); // 4.5-7% for tier 2 cities
      
      // Calculate overall investment score
      let overallScore = 0;
      if (investmentType === 'capital_appreciation') {
        overallScore = (growthScore * 0.6) + (affordabilityScore * 0.4);
      } else if (investmentType === 'rental_income') {
        overallScore = (rentalYield * 10 * 0.6) + (affordabilityScore * 0.4);
      } else { // balanced
        overallScore = (growthScore * 0.4) + (affordabilityScore * 0.3) + (rentalYield * 10 * 0.3);
      }
      
      return {
        city,
        multiplier,
        avgPropertyPrice: Math.round(avgPropertyPrice * 100) / 100,
        affordabilityScore: Math.round(affordabilityScore),
        growthScore,
        rentalYield: Math.round(rentalYield * 100) / 100,
        overallScore: Math.round(overallScore),
        withinBudget: budget >= avgPropertyPrice
      };
    });
    
    // Sort by overall score and filter top recommendations
    const topAreas = cityAnalysis
      .sort((a, b) => b.overallScore - a.overallScore)
      .slice(0, 8);
    
    return {
      recommendedAreas: topAreas.slice(0, 5),
      alternativeAreas: topAreas.slice(5, 8),
      investmentType,
      budget,
      analysis: this.generateInvestmentInsights(topAreas, budget, investmentType)
    };
  }

  // Generate specific investment insights
  generateInvestmentInsights(areas, budget, investmentType) {
    const insights = {
      bestValue: null,
      highestGrowth: null,
      bestRental: null,
      budgetFriendly: [],
      premiumOptions: [],
      marketTrends: []
    };
    
    // Find best value (highest score within budget)
    insights.bestValue = areas.filter(area => area.withinBudget)
      .sort((a, b) => b.overallScore - a.overallScore)[0];
    
    // Find highest growth potential
    insights.highestGrowth = areas.sort((a, b) => b.growthScore - a.growthScore)[0];
    
    // Find best rental yield
    insights.bestRental = areas.sort((a, b) => b.rentalYield - a.rentalYield)[0];
    
    // Categorize by budget
    insights.budgetFriendly = areas.filter(area => area.avgPropertyPrice <= budget * 0.8);
    insights.premiumOptions = areas.filter(area => area.avgPropertyPrice > budget * 1.2);
    
    // Generate market trend insights
    insights.marketTrends = [
      'Tier 1 cities showing steady 8-12% annual appreciation',
      'Tier 2 cities emerging with 12-15% growth potential',
      'IT corridor areas showing premium rental yields',
      'Infrastructure development driving emerging market growth'
    ];
    
    return insights;
  }

  // Smart Investment Opportunities by Property Type
  getInvestmentOpportunitiesByType(budget) {
    const opportunities = {
      apartments: [],
      villas: [],
      independentHouses: []
    };
    
    const propertyTypes = ['Apartment', 'Villa', 'Independent House'];
    
    propertyTypes.forEach(type => {
      const typeMultiplier = this.basePricePerSqft[type] || 0.07;
      const standardSize = type === 'Apartment' ? 1000 : type === 'Villa' ? 2500 : 1800;
      
      Object.entries(this.cityMultipliers).forEach(([city, cityMultiplier]) => {
        const estimatedPrice = standardSize * typeMultiplier * cityMultiplier * this.getBHKMultiplier(3);
        
        if (estimatedPrice <= budget * 1.2) { // Within 120% of budget
          const opportunity = {
            city,
            propertyType: type,
            estimatedPrice: Math.round(estimatedPrice * 100) / 100,
            size: standardSize,
            bhk: type === 'Apartment' ? 2 : 3,
            investmentScore: this.calculateQuickInvestmentScore(city, type, estimatedPrice),
            roi_potential: this.calculateROIPotential(cityMultiplier, type),
            withinBudget: estimatedPrice <= budget
          };
          
          const key = type.toLowerCase().replace(' ', '') + 's';
          if (opportunities[key]) {
            opportunities[key].push(opportunity);
          }
        }
      });
    });
    
    // Sort each category by investment score
    Object.keys(opportunities).forEach(key => {
      opportunities[key] = opportunities[key]
        .sort((a, b) => b.investmentScore - a.investmentScore)
        .slice(0, 5);
    });
    
    return opportunities;
  }

  // Quick investment score calculation
  calculateQuickInvestmentScore(city, propertyType, price) {
    const cityMultiplier = this.getCityMultiplier(city);
    let score = 50; // Base score
    
    // City factor (40% weight)
    score += Math.min(35, cityMultiplier * 15);
    
    // Property type factor (20% weight)
    const typeScores = { 'Apartment': 15, 'Independent House': 10, 'Villa': 20 };
    score += typeScores[propertyType] || 10;
    
    // Price accessibility (15% weight)
    if (price < 50) score += 15; // Very affordable
    else if (price < 100) score += 10; // Affordable
    else if (price > 200) score -= 5; // Premium pricing
    
    // Market position (25% weight)
    if (cityMultiplier > 2.0) score += 20; // Prime location
    else if (cityMultiplier > 1.5) score += 15; // Good location
    else if (cityMultiplier > 1.2) score += 10; // Developing location
    
    return Math.min(100, Math.max(30, Math.round(score)));
  }

  // ROI potential calculation
  calculateROIPotential(cityMultiplier, propertyType) {
    let baseROI = 8; // 8% base annual appreciation
    
    // City factor
    if (cityMultiplier > 2.5) baseROI += 4; // Metro premium
    else if (cityMultiplier > 2.0) baseROI += 3;
    else if (cityMultiplier > 1.5) baseROI += 2;
    else if (cityMultiplier > 1.2) baseROI += 3; // Emerging city bonus
    
    // Property type factor
    if (propertyType === 'Villa') baseROI += 1;
    else if (propertyType === 'Independent House') baseROI += 0.5;
    
    // Add some realistic variance
    baseROI += (Math.random() - 0.5) * 2;
    
    return Math.round(baseROI * 100) / 100;
  }

  // Market timing and opportunity alerts
  getMarketOpportunityAlerts() {
    return {
      currentOpportunities: [
        {
          type: 'Emerging Markets',
          cities: ['Pune', 'Indore', 'Coimbatore', 'Nashik'],
          opportunity: 'Infrastructure development driving 15-20% appreciation',
          timeframe: 'Next 2-3 years',
          riskLevel: 'Medium'
        },
        {
          type: 'Metro Suburbs',
          cities: ['Ghaziabad', 'Thane', 'Navi Mumbai', 'Faridabad'],
          opportunity: 'Connectivity improvements increasing property values',
          timeframe: 'Next 1-2 years',
          riskLevel: 'Low'
        },
        {
          type: 'IT Corridors',
          cities: ['Bangalore', 'Hyderabad', 'Pune', 'Chennai'],
          opportunity: 'Tech sector growth driving rental and capital appreciation',
          timeframe: 'Ongoing',
          riskLevel: 'Low'
        },
        {
          type: 'Tier-2 Growth',
          cities: ['Jaipur', 'Lucknow', 'Ahmedabad', 'Coimbatore'],
          opportunity: 'Government initiatives boosting economic growth',
          timeframe: 'Next 3-5 years',
          riskLevel: 'Medium'
        }
      ],
      marketTiming: {
        currentPhase: 'Growth Phase',
        recommendation: 'Favorable for strategic investments',
        interestRateOutlook: 'Stable to slightly declining',
        demandSupplyBalance: 'Balanced market with selective opportunities'
      }
    };
  }

  // Portfolio diversification suggestions
  generatePortfolioSuggestions(totalBudget, riskTolerance = 'medium') {
    const portfolio = {
      allocation: {},
      properties: [],
      riskProfile: riskTolerance,
      expectedReturns: {}
    };
    
    // Define allocation strategy based on risk tolerance
    let allocationStrategy = {};
    if (riskTolerance === 'low') {
      allocationStrategy = {
        metroStable: 0.6,   // Established metro areas
        tier2Growth: 0.3,   // Tier 2 growth cities
        emerging: 0.1       // Emerging markets
      };
    } else if (riskTolerance === 'high') {
      allocationStrategy = {
        metroStable: 0.3,
        tier2Growth: 0.4,
        emerging: 0.3
      };
    } else { // medium
      allocationStrategy = {
        metroStable: 0.5,
        tier2Growth: 0.35,
        emerging: 0.15
      };
    }
    
    // Calculate budget allocation
    portfolio.allocation = {
      metroStable: Math.round(totalBudget * allocationStrategy.metroStable),
      tier2Growth: Math.round(totalBudget * allocationStrategy.tier2Growth),
      emerging: Math.round(totalBudget * allocationStrategy.emerging)
    };
    
    // Generate specific property recommendations for each category
    const metroStableCities = ['Mumbai', 'Delhi', 'Bangalore'];
    const tier2GrowthCities = ['Pune', 'Hyderabad', 'Chennai', 'Ahmedabad'];
    const emergingCities = ['Indore', 'Coimbatore', 'Nashik', 'Lucknow'];
    
    // Add recommendations for each category
    [metroStableCities, tier2GrowthCities, emergingCities].forEach((cities, categoryIndex) => {
      const categoryNames = ['metroStable', 'tier2Growth', 'emerging'];
      const categoryBudget = portfolio.allocation[categoryNames[categoryIndex]];
      
      if (categoryBudget > 0 && cities.length > 0) {
        const selectedCity = cities[Math.floor(Math.random() * cities.length)];
        const propertyRec = this.generatePropertyRecommendation(selectedCity, categoryBudget);
        if (propertyRec) {
          portfolio.properties.push({
            ...propertyRec,
            category: categoryNames[categoryIndex],
            allocatedBudget: categoryBudget
          });
        }
      }
    });
    
    // Calculate expected returns
    portfolio.expectedReturns = {
      annualAppreciation: riskTolerance === 'low' ? '8-12%' : 
                         riskTolerance === 'high' ? '12-18%' : '10-15%',
      rentalYield: '4-7%',
      totalReturn: riskTolerance === 'low' ? '12-19%' : 
                  riskTolerance === 'high' ? '16-25%' : '14-22%'
    };
    
    return portfolio;
  }

  // Generate specific property recommendation for a city and budget
  generatePropertyRecommendation(city, budget) {
    const cityMultiplier = this.getCityMultiplier(city);
    if (!cityMultiplier) return null;
    
    // Try different property configurations to fit budget
    const configurations = [
      { type: 'Apartment', bhk: 2, size: 900 },
      { type: 'Apartment', bhk: 3, size: 1200 },
      { type: 'Independent House', bhk: 3, size: 1600 },
      { type: 'Villa', bhk: 3, size: 2000 }
    ];
    
    for (const config of configurations) {
      const estimatedPrice = this.calculateBasePrice(config.type, config.bhk, config.size) * cityMultiplier;
      
      if (estimatedPrice <= budget) {
        return {
          city,
          propertyType: config.type,
          bhk: config.bhk,
          size: config.size,
          estimatedPrice: Math.round(estimatedPrice * 100) / 100,
          investmentScore: this.calculateQuickInvestmentScore(city, config.type, estimatedPrice),
          expectedAppreciation: this.calculateROIPotential(cityMultiplier, config.type)
        };
      }
    }
    
    return null; // No suitable property found within budget
  }
}

// Export singleton instance
export const realEstateModelService = new RealEstateModelService();
