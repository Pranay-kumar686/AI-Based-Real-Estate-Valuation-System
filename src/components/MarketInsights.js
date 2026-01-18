import React, { useState, useRef } from 'react';
import { Brain, Target, FileText, Calendar, TrendingUp, TrendingDown } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { useProperty } from '../contexts/PropertyContext';
import { useTheme } from '../contexts/ThemeContext';

const GenAINarratives = () => {
  const { propertyData, updatePropertyData, isFormValid } = useProperty();
  const { isDark } = useTheme();
  const [loading, setLoading] = useState(false);
  const [narrative, setNarrative] = useState(null);
  const reportRef = useRef(null);

  const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Pune'];
  const propertyTypes = ['Apartment', 'Independent House', 'Villa', 'Penthouse', 'Studio'];
  const timeframes = [
    { value: '6M', label: '6 Months' },
    { value: '1Y', label: '1 Year' },
    { value: '3Y', label: '3 Years' }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    updatePropertyData({ [name]: value });
  };

  const generateNarrative = (e) => {
    e.preventDefault();
    if (!isFormValid()) return;
    setLoading(true);

    setTimeout(() => {
      const rand = (min, max, digits = 1) => (Math.random() * (max - min) + min).toFixed(digits);
      const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

      const priceNow = Math.floor(Math.random() * 500) + 200; // Lakhs
      const ppsf = rand(0.08, 0.18, 2);
      const growth6 = rand(3, 12);
      const growth1 = rand(8, 22);
      const growth3 = rand(18, 45);

      const data = {
        subject: {
          address: propertyData.locality,
          city: propertyData.city,
          propertyType: propertyData.propertyType,
          size: Number(propertyData.size),
          yearBuilt: propertyData.yearBuilt,
          currentValue: priceNow,
          pricePerSqFt: ppsf
        },
        cma: {
          trend: pick(['Rising', 'Stable']),
          demand: pick(['High', 'Moderate']),
          daysOnMarket: Math.floor(Math.random() * 30) + 20,
          comps: [
            { distance: '0.5 km', adj: rand(-5, 12), price: Math.floor(Math.random() * 350) + 180 },
            { distance: '1.1 km', adj: rand(-8, 15), price: Math.floor(Math.random() * 350) + 180 },
            { distance: '2.0 km', adj: rand(-10, 20), price: Math.floor(Math.random() * 350) + 180 }
          ]
        },
        projections: {
          sixMonths: { value: Math.floor(priceNow * (1 + Number(growth6) / 100)), growth: growth6 },
          oneYear: { value: Math.floor(priceNow * (1 + Number(growth1) / 100)), growth: growth1 },
          threeYears: { value: Math.floor(priceNow * (1 + Number(growth3) / 100)), growth: growth3 }
        },
        risks: [
          'Interest rate volatility impacting affordability',
          'Execution timelines of local infrastructure projects',
          'Regulatory changes affecting stamp duty or taxation'
        ],
        opportunities: [
          'Supply constraints in comparable inventory',
          'Migration-driven demand in the micro-market',
          'Upcoming transit connectivity improvements'
        ]
      };

      const summary = `Based on comparable sales and live market signals in ${data.subject.city}, the estimated current value for ${data.subject.address} is ₹${data.subject.currentValue} Lakhs (₹${data.subject.pricePerSqFt}/sq ft). The market is ${data.cma.trend.toLowerCase()} with ${data.cma.demand.toLowerCase()} buyer demand and an average ${data.cma.daysOnMarket} days on market.`;

      const comps = data.cma.comps
        .map((c, i) => `Comp ${i + 1} (${c.distance}): ₹${c.price}L with net adjustment ${c.adj}%`)
        .join(' | ');

      const thesis = data.opportunities[0] + ', ' + data.opportunities[1].toLowerCase() + ', and ' + data.opportunities[2].toLowerCase() + ' indicate upside potential over the next cycle.';

      const reco = [
        'Target negotiation range: 1.5% to 4.0% below ask if inventory is moderate',
        'Hold horizon: 2–3 years to realize projected appreciation',
        'Prioritize units with ventilation, floor height, and noise insulation for resale premium'
      ];

      setNarrative({ data, summary, comps, thesis, reco });
      setLoading(false);
    }, 2000);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <div className="w-20 h-20 bg-primary-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <Brain className="w-10 h-10 text-primary-400" />
        </div>
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
          GenAI Narratives
        </h1>
        <p className="text-xl text-gray-300 max-w-3xl mx-auto">
          CMA-driven, AI-generated narratives with future value scenarios for decision-ready insights
        </p>
      </div>

      {!narrative && (
        <div className="max-w-4xl mx-auto bg-gray-900/70 backdrop-blur rounded-xl p-8 border border-gray-800">
          <h2 className="text-2xl font-semibold text-primary-400 mb-6 flex items-center justify-center tracking-wide">
            <FileText className="w-6 h-6 text-primary-400 mr-3" />
            <span className="relative">
              Generate CMA + Future Value Narrative
              <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-gradient-to-r from-primary-400 to-primary-600"></span>
            </span>
          </h2>
          <form onSubmit={generateNarrative} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Address *</label>
                <input
                  type="text"
                  name="locality"
                  value={propertyData.locality}
                  onChange={handleChange}
                  placeholder="Enter complete address"
                  className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
                <select
                  name="city"
                  value={propertyData.city}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                  required
                >
                  {cities.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Property Type *</label>
                <select
                  name="propertyType"
                  value={propertyData.propertyType}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                  required
                >
                  {propertyTypes.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Size (sq ft) *</label>
                <input
                  type="number"
                  name="size"
                  value={propertyData.size}
                  onChange={handleChange}
                  placeholder="e.g., 1500"
                  className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Year Built *</label>
                <input
                  type="number"
                  name="yearBuilt"
                  value={propertyData.yearBuilt}
                  onChange={handleChange}
                  placeholder="e.g., 2012"
                  min="1950"
                  max="2025"
                  className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-2" /> Timeframe
                </label>
                <select
                  name="timeframe"
                  value={propertyData.timeframe}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-700 bg-black text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                >
                  {timeframes.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={!isFormValid() || loading}
              className={`w-full py-3 px-6 rounded-lg font-semibold text-white transition-colors ${
                isFormValid() && !loading ? 'bg-primary-600 hover:bg-primary-700' : 'bg-gray-600 cursor-not-allowed'
              }`}
            >
              {loading ? 'Generating Narrative...' : 'Generate GenAI Narrative'}
            </button>
          </form>
        </div>
      )}

      {narrative && (
        <div className="space-y-6" ref={reportRef}>
          <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl shadow-md p-6 text-white">
            <h2 className="text-2xl font-bold mb-2">GenAI Narrative Generated</h2>
            <p className="opacity-90">CMA insights with future value projections are ready for review.</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <FileText className="w-5 h-5 text-primary-600 mr-2" /> Executive Summary
            </h3>
            <p className="text-gray-700 leading-relaxed">{narrative.summary}</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <Target className="w-5 h-5 text-purple-600 mr-2" /> Future Value Scenarios
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center p-6 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="text-lg font-semibold text-gray-900 mb-2">6 Months</h4>
                <div className="text-3xl font-bold text-blue-600 mb-2">₹{narrative.data.projections.sixMonths.value}L</div>
                <p className="text-green-600 font-medium">+{narrative.data.projections.sixMonths.growth}% Growth</p>
              </div>
              <div className="text-center p-6 bg-green-50 rounded-lg border border-green-200">
                <h4 className="text-lg font-semibold text-gray-900 mb-2">1 Year</h4>
                <div className="text-3xl font-bold text-green-600 mb-2">₹{narrative.data.projections.oneYear.value}L</div>
                <p className="text-green-600 font-medium">+{narrative.data.projections.oneYear.growth}% Growth</p>
              </div>
              <div className="text-center p-6 bg-purple-50 rounded-lg border border-purple-200">
                <h4 className="text-lg font-semibold text-gray-900 mb-2">3 Years</h4>
                <div className="text-3xl font-bold text-purple-600 mb-2">₹{narrative.data.projections.threeYears.value}L</div>
                <p className="text-green-600 font-medium">+{narrative.data.projections.threeYears.growth}% Growth</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <h3 className="text-xl font-semibold text-gray-900 mb-2 flex items-center">
              <TrendingUp className="w-4 h-4 text-green-600 mr-2" /> CMA Snapshot
            </h3>
            <p className="text-gray-700 mb-3"><span className="font-medium">Comparables:</span> {narrative.comps}</p>
            <div className="flex items-center text-sm text-gray-600">
              <TrendingDown className="w-4 h-4 text-red-600 mr-2" />
              <span>Avg Days on Market: {narrative.data.cma.daysOnMarket} | Demand: {narrative.data.cma.demand}</span>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Investment Thesis</h3>
              <p className="text-gray-700 leading-relaxed">{narrative.thesis}</p>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Actionable Recommendations</h3>
              <ul className="space-y-2">
                {narrative.reco.map((r, i) => (
                  <li key={i} className="flex items-start">
                    <div className="w-2 h-2 bg-primary-600 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                    <span className="text-gray-700">{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Risk Factors</h3>
            <ul className="grid md:grid-cols-3 gap-3">
              {narrative.data.risks.map((r, i) => (
                <li key={i} className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">{r}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 text-center max-w-md mx-4 shadow-xl">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Generating AI Narrative</h3>
            <p className="text-gray-600 mb-4">Synthesizing comparables, market context, and future value scenarios...</p>
            <div className="text-sm text-gray-500">This may take a few moments</div>
          </div>
        </div>
      )}

      {narrative && (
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
              pdf.save('GenAI_Narrative.pdf');
            }}
            className="inline-flex items-center px-4 py-2 rounded-md bg-primary-600 hover:bg-primary-700 text-white font-semibold shadow-[0_0_20px_rgba(234,88,12,0.35)]"
          >
            <FileText className="w-4 h-4 mr-2" /> Download Narrative
          </button>
        </div>
      )}
    </div>
  );
};

export default GenAINarratives;
