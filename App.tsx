import React, { useState } from 'react';
import { Header } from './components/Header';
import { SearchForm } from './components/SearchForm';
import { DealGrid } from './components/DealGrid';
import { fetchDeals } from './services/geminiService';
import { Deal } from './types';

const App: React.FC = () => {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [currentPlatform, setCurrentPlatform] = useState<string>('Compare All');

  const handleSearch = async (query: string, platform: string) => {
    setLoading(true);
    setError(null);
    setHasSearched(true);
    setCurrentPlatform(platform);
    setDeals([]);

    try {
      const results = await fetchDeals(query, platform);
      setDeals(results);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch deals. Please ensure your API key is valid or try a different search.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-gray-800">
      <Header />
      
      <main className="flex-grow container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex flex-col items-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4 text-gray-900">
            Compare Prices Global & Local
          </h2>
          <p className="text-center text-gray-600 mb-8 max-w-2xl text-lg">
            Find the best deals on AliExpress, Temu, Jumia, and Konga. Compare import savings vs. local delivery speed instantly.
          </p>
          <SearchForm onSearch={handleSearch} isLoading={loading} />
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 mb-8 rounded shadow-sm max-w-2xl mx-auto" role="alert">
            <p className="font-bold">Error</p>
            <p>{error}</p>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-500 mb-4"></div>
            <p className="text-gray-500 text-lg animate-pulse">Scanning global & local markets...</p>
          </div>
        )}

        {!loading && !error && deals.length > 0 && (
          <DealGrid deals={deals} />
        )}

        {!loading && !error && hasSearched && deals.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <i className="fas fa-search mb-4 text-4xl text-gray-300"></i>
            <p>No results found. Try a broader category like "Wireless Earbuds" or "Smartphone".</p>
          </div>
        )}
      </main>

      <footer className="bg-gray-800 text-white py-6 mt-auto">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm opacity-75">&copy; {new Date().getFullYear()} Global Deal Sniper. Not affiliated with AliExpress, Temu, Jumia, or Konga.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;