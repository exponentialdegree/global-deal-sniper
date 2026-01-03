import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="bg-gradient-to-r from-blue-900 to-indigo-800 text-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-white text-blue-900 p-2 rounded-full shadow-sm">
            <i className="fas fa-globe-africa text-xl"></i>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Global Deal Sniper</h1>
        </div>
        <div className="hidden sm:block">
          <span className="text-xs font-semibold bg-white/20 px-3 py-1 rounded-full uppercase tracking-wider">
            Multi-Platform AI
          </span>
        </div>
      </div>
    </header>
  );
};