import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './components/Home';
import PropertyValuation from './components/PropertyValuation';
import CMAAnalysis from './components/CMAAnalysis';
import PriceTrends from './components/PriceTrends';
import MarketInsights from './components/MarketInsights';
import Footer from './components/Footer';
import { PropertyProvider } from './contexts/PropertyContext';
import { ThemeProvider } from './contexts/ThemeContext';

function App() {
  return (
    <ThemeProvider>
      <PropertyProvider>
        <Router>
          <div className="min-h-screen bg-black dark:bg-black light:bg-gray-50 text-gray-100 dark:text-gray-100 light:text-gray-900 transition-colors duration-300">
            <Navbar />
            <main className="container mx-auto px-4 py-8">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/valuation" element={<PropertyValuation />} />
                <Route path="/cma" element={<CMAAnalysis />} />
                <Route path="/price-trends" element={<PriceTrends />} />
                <Route path="/genai" element={<MarketInsights />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </PropertyProvider>
    </ThemeProvider>
  );
}

export default App;
