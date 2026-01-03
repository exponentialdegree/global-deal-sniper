import React, { useState, useMemo } from 'react';
import { DealCard } from './DealCard';
import { Deal } from '../types';

interface DealGridProps {
  deals: Deal[];
}

type SortOption = 'default' | 'price-asc' | 'price-desc' | 'rating-desc';

export const DealGrid: React.FC<DealGridProps> = ({ deals }) => {
  const [sortBy, setSortBy] = useState<SortOption>('default');

  const sortedDeals = useMemo(() => {
    const items = [...deals];

    // Helper to get a standardized price for sorting
    // Very rough conversion: 1 USD = 1600 NGN for sorting purposes
    const getSortablePrice = (d: Deal) => {
      const match = d.price_estimate.match(/[\d,.]+/);
      if (!match) return 0;
      let val = parseFloat(match[0].replace(/,/g, ''));
      
      // If currency is USD, multiply by 1600 to approximate NGN for comparison
      if (d.currency === 'USD') {
        val = val * 1600;
      }
      return val;
    };

    switch (sortBy) {
      case 'price-asc':
        return items.sort((a, b) => getSortablePrice(a) - getSortablePrice(b));
      case 'price-desc':
        return items.sort((a, b) => getSortablePrice(b) - getSortablePrice(a));
      case 'rating-desc':
        return items.sort((a, b) => b.rating - a.rating);
      default:
        return items;
    }
  }, [deals, sortBy]);

  return (
    <div className="flex flex-col">
      <div className="flex justify-between items-center mb-6 border-b border-gray-200 pb-4">
        <p className="text-gray-600 font-medium">
          Found {deals.length} deals
        </p>
        
        <div className="flex items-center space-x-2">
          <label htmlFor="sort-deals" className="text-sm text-gray-500 hidden sm:inline-block">Sort by:</label>
          <div className="relative">
            <select
              id="sort-deals"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="appearance-none bg-white border border-gray-300 hover:border-indigo-500 text-gray-700 py-2 pl-4 pr-10 rounded-lg leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 transition-colors cursor-pointer text-sm"
            >
              <option value="default">Top Picks (AI Ranked)</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Highest Rated</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
              <i className="fas fa-chevron-down text-xs"></i>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedDeals.map((deal) => (
          <DealCard 
            key={`${deal.platform}-${deal.brand_model}-${deal.search_term}`} 
            deal={deal} 
            rank={deals.indexOf(deal) + 1} 
          />
        ))}
      </div>
    </div>
  );
};