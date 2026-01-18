import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, BarChart3, TrendingUp, Zap, Shield, Target, MessageCircle, LineChart } from 'lucide-react';
import ChatBot from './ChatBot';


const Home = () => {
  const [isChatBotOpen, setIsChatBotOpen] = useState(false);
  
  const features = [
    {
      icon: Calculator,
      title: 'AI Property Valuation',
      description: 'Get accurate property valuations using our advanced machine learning models trained on comprehensive market data.',
      href: '/valuation'
    },
    {
      icon: BarChart3,
      title: 'Comparative Market Analysis',
      description: 'Generate detailed CMA reports with AI-powered insights and future value predictions for informed decision making.',
      href: '/cma'
    },
    {
      icon: LineChart,
      title: 'Price Trend Analysis',
      description: 'Advanced time series forecasting with ARIMA, SARIMA, and regression models for comprehensive price trend analysis.',
      href: '/price-trends'
    },
    {
      icon: TrendingUp,
      title: 'GenAI Narratives',
      description: 'Generate CMA-driven AI narratives with future value scenarios for decision-ready insights.',
      href: '/genai'
    }
  ];

  const benefits = [
    {
      icon: Zap,
      title: 'Lightning Fast',
      description: 'Get valuations and reports in seconds, not days'
    },
    {
      icon: Shield,
      title: 'Data-Driven',
      description: 'Built on millions of real estate transactions and market data points'
    },
    {
      icon: Target,
      title: 'Accurate Predictions',
      description: 'AI models continuously learn and improve accuracy over time'
    }
  ];

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <div className="relative text-center py-16 px-4 bg-[radial-gradient(ellipse_at_center,_#111_0%,_#000_70%)] dark:bg-[radial-gradient(ellipse_at_center,_#111_0%,_#000_70%)] light:bg-[radial-gradient(ellipse_at_center,_#f8fafc_0%,_#e2e8f0_70%)] overflow-hidden transition-colors duration-300">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full bg-primary-600/20 blur-3xl"></div>
          <div className="absolute bottom-[-200px] right-[-200px] w-[600px] h-[600px] rounded-full bg-primary-400/10 blur-3xl"></div>
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold text-white dark:text-white light:text-gray-900 mb-6 tracking-tight">
          AI-Powered Real Estate
          <span className="text-primary-500 block">Valuation System</span>
        </h1>
        <p className="text-xl text-gray-300 dark:text-gray-300 light:text-gray-600 mb-8 max-w-3xl mx-auto">
          Leverage the power of artificial intelligence to get accurate property valuations, 
          comprehensive market analysis, and future value predictions for informed real estate decisions.
        </p>
        <div className="relative z-10 flex flex-col sm:flex-row gap-4 justify-center flex-wrap">
          <Link
            to="/valuation"
            className="bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-all shadow-[0_0_25px_rgba(249,115,22,0.35)] hover:shadow-[0_0_40px_rgba(249,115,22,0.55)]"
          >
            Get Property Valuation
          </Link>
          <Link
            to="/price-trends"
            className="bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-all shadow-[0_0_25px_rgba(249,115,22,0.35)] hover:shadow-[0_0_40px_rgba(249,115,22,0.55)]"
          >
            Analyze Price Trends
          </Link>
          <Link
            to="/cma"
            className="border border-primary-600 text-primary-400 px-8 py-3 rounded-lg font-semibold hover:bg-primary-900/20 transition-all shadow-[0_0_0_rgba(0,0,0,0)] hover:shadow-[0_0_25px_rgba(249,115,22,0.35)]"
          >
            Generate CMA Report
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <Link
              key={feature.title}
              to={feature.href}
              className="group bg-gray-900/70 dark:bg-gray-900/70 light:bg-white/70 backdrop-blur p-6 rounded-xl border border-gray-800 dark:border-gray-800 light:border-gray-200 hover:border-primary-700 transition-all duration-300 hover:-translate-y-1"
            >
              <div className="w-12 h-12 bg-primary-900/30 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary-800/40 transition-colors">
                <Icon className="w-6 h-6 text-primary-400" />
              </div>
              <h3 className="text-xl font-semibold text-white dark:text-white light:text-gray-900 mb-2 group-hover:text-primary-400 transition-colors">
                {feature.title}
              </h3>
              <p className="text-gray-300 dark:text-gray-300 light:text-gray-600 leading-relaxed">
                {feature.description}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Benefits Section */}
      <div className="bg-gray-900/70 dark:bg-gray-900/70 light:bg-white/70 backdrop-blur rounded-2xl p-8 border border-gray-800 dark:border-gray-800 light:border-gray-200 transition-colors duration-300">
        <h2 className="text-3xl font-bold text-center text-white dark:text-white light:text-gray-900 mb-12">
          Why Choose Our AI System?
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <div key={benefit.title} className="text-center">
                <div className="w-16 h-16 bg-primary-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-8 h-8 text-primary-400" />
                </div>
                <h3 className="text-xl font-semibold text-white dark:text-white light:text-gray-900 mb-2">
                  {benefit.title}
                </h3>
                <p className="text-gray-300 dark:text-gray-300 light:text-gray-600">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-primary-700 to-primary-600 rounded-2xl p-8 text-center text-white shadow-lg shadow-primary-900/30">
        <h2 className="text-3xl font-bold mb-4">
          Ready to Get Started?
        </h2>
        <p className="text-xl mb-6 opacity-90">
          Join thousands of real estate professionals who trust our AI system for accurate valuations and market insights.
        </p>
        <Link
          to="/valuation"
          className="bg-white text-primary-700 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-block"
        >
          Start Your Free Valuation
        </Link>
      </div>

      {/* Floating ChatBot Button */}
      <button
        onClick={() => setIsChatBotOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white rounded-full shadow-lg shadow-primary-900/30 hover:shadow-xl hover:shadow-primary-900/40 transition-all duration-300 flex items-center justify-center z-40 hover:scale-105"
        aria-label="Open AI Assistant"
      >
        <MessageCircle className="w-6 h-6" />
      </button>

      {/* ChatBot Modal */}
      <ChatBot 
        isOpen={isChatBotOpen}
        onClose={() => setIsChatBotOpen(false)}
      />
    </div>
  );
};

export default Home;
