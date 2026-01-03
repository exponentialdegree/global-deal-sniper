import React, { useState } from 'react';

interface SearchFormProps {
  onSearch: (query: string, platform: string) => void;
  isLoading: boolean;
}

export const SearchForm: React.FC<SearchFormProps> = ({ onSearch, isLoading }) => {
  const [query, setQuery] = useState('');
  const [platform, setPlatform] = useState('Compare All');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query, platform);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-3xl relative group flex flex-col sm:flex-row gap-2">
      <div className="relative flex-none sm:w-1/4">
         <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            disabled={isLoading}
            className="w-full h-full p-4 rounded-lg sm:rounded-l-full sm:rounded-r-none border-2 border-gray-400 bg-gray-50 text-gray-900 font-bold focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 outline-none appearance-none cursor-pointer shadow-sm transition-colors"
         >
           <option value="Compare All">Compare All</option>
           <option value="AliExpress">AliExpress</option>
           <option value="Temu">Temu</option>
           <option value="Jumia">Jumia (NG)</option>
           <option value="Konga">Konga (NG)</option>
         </select>
         <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-700">
            <i className="fas fa-chevron-down text-xs"></i>
         </div>
      </div>

      <div className="relative flex-grow">
        <i className="fas fa-search absolute left-5 top-1/2 -translate-y-1/2 text-gray-600 text-xl group-focus-within:text-indigo-700 transition-colors z-10"></i>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search items (e.g. 'Oraimo Pods', 'Gan Charger')..."
          className="w-full pl-14 pr-40 py-4 rounded-lg sm:rounded-l-none sm:rounded-r-full border-2 border-gray-400 bg-white text-gray-900 placeholder-gray-600 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 outline-none text-lg font-medium transition-all shadow-sm"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading || !query.trim()}
          className={`absolute right-2 top-2 bottom-2 rounded-full px-8 font-bold text-white transition-all transform duration-200 z-10
            ${isLoading || !query.trim() 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-indigo-700 hover:bg-indigo-800 hover:scale-105 active:scale-95 shadow-md'
            }`}
        >
          {isLoading ? 'Hunting...' : 'Hunt'}
        </button>
      </div>
    </form>
  );
};