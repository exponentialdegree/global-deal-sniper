import React, { useState, useEffect } from 'react';
import { Deal } from '../types';
import { generateDealImage } from '../services/geminiService';

interface DealCardProps {
  deal: Deal;
  rank: number;
}

export const DealCard: React.FC<DealCardProps> = ({ deal, rank }) => {
  const isTopTier = rank <= 3;
  const [isFavorited, setIsFavorited] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showShareFeedback, setShowShareFeedback] = useState(false);
  
  // Enhanced Image State
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageStatus, setImageStatus] = useState<'loading' | 'loaded' | 'error'>('loading');

  // Sync with LocalStorage
  useEffect(() => {
    try {
      const storedFavs = localStorage.getItem('global_sniper_favorites');
      if (storedFavs) {
        const favsArray = JSON.parse(storedFavs);
        if (Array.isArray(favsArray)) {
          const uniqueId = `${deal.platform}_${deal.brand_model}`;
          setIsFavorited(favsArray.includes(uniqueId));
        }
      }
    } catch (e) {
      console.error("Error accessing localStorage", e);
    }
  }, [deal.brand_model, deal.platform]);

  // Generate Image
  useEffect(() => {
    let isMounted = true;
    setImageStatus('loading');
    setImageUrl(null);
    
    const fetchImage = async () => {
      try {
        const img = await generateDealImage(deal.brand_model);
        if (!isMounted) return;

        if (img) {
          setImageUrl(img);
        } else {
          setImageStatus('error');
        }
      } catch (e) {
        if (isMounted) setImageStatus('error');
      }
    };
    fetchImage();
    return () => { isMounted = false; };
  }, [deal.brand_model]);

  const toggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const storedFavs = localStorage.getItem('global_sniper_favorites');
      let favsArray: string[] = storedFavs ? JSON.parse(storedFavs) : [];
      const uniqueId = `${deal.platform}_${deal.brand_model}`;
      
      if (isFavorited) {
        favsArray = favsArray.filter(item => item !== uniqueId);
      } else {
        if (!favsArray.includes(uniqueId)) {
          favsArray.push(uniqueId);
        }
      }
      
      localStorage.setItem('global_sniper_favorites', JSON.stringify(favsArray));
      setIsFavorited(!isFavorited);
    } catch (e) {
      console.error("Error updating localStorage", e);
    }
  };

  const getProductUrl = () => {
    const encoded = encodeURIComponent(deal.search_term);
    switch (deal.platform) {
      case 'AliExpress': return `https://www.aliexpress.com/wholesale?SearchText=${encoded}`;
      case 'Temu': return `https://www.temu.com/search_result.html?search_key=${encoded}`;
      case 'Jumia': return `https://www.jumia.com.ng/catalog/?q=${encoded}`;
      case 'Konga': return `https://www.konga.com/search?search=${encoded}`;
      default: return `https://www.google.com/search?q=${encoded}`;
    }
  };

  const getPlatformColor = () => {
    switch (deal.platform) {
      case 'AliExpress': return 'bg-orange-500 text-white';
      case 'Temu': return 'bg-orange-400 text-white';
      case 'Jumia': return 'bg-black text-white';
      case 'Konga': return 'bg-pink-600 text-white';
      default: return 'bg-gray-600 text-white';
    }
  };

  const getPlatformIcon = () => {
    switch (deal.platform) {
      case 'AliExpress': return 'fa-shopping-bag';
      case 'Temu': return 'fa-box-open';
      case 'Jumia': return 'fa-star';
      case 'Konga': return 'fa-shopping-cart';
      default: return 'fa-globe';
    }
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = getProductUrl();
    try {
      await navigator.clipboard.writeText(url);
      setShowShareFeedback(true);
      setTimeout(() => setShowShareFeedback(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  // Formatting Helper for Verdict
  const renderVerdict = (text: string) => {
    // If not expanded, return plain text clamped
    if (!isExpanded) {
      return <span className="line-clamp-2 text-gray-700">{text}</span>;
    }

    // Check if text has explicit list markers or just sentences
    const hasListMarkers = text.match(/[-*•]|\d+\.\s/);
    
    let items: string[] = [];
    
    if (hasListMarkers) {
       // Split by newlines or list markers
       items = text.split(/\n|(?=[-•*]|\d+\.\s)/).filter(l => l.trim().length > 0).map(l => l.replace(/^[-*•]|\d+\.\s/, '').trim());
    } else {
       // Split by sentences
       items = text.split(/(?<=[.!?])\s+/).filter(s => s.trim().length > 0);
    }

    if (items.length > 1) {
      return (
        <ul className="space-y-2 mt-2 text-sm animate-[fadeIn_0.3s_ease-in-out]">
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start">
                <span className={`mr-2 mt-0.5 shrink-0 ${isTopTier ? 'text-indigo-500' : 'text-gray-400'}`}>
                  <i className="fas fa-check-circle text-xs"></i>
                </span>
                <span className="leading-relaxed text-gray-700">{item}</span>
            </li>
          ))}
        </ul>
      );
    }
    
    return <p className="leading-relaxed text-sm mt-1 text-gray-700">{text}</p>;
  };

  const displayName = deal.brand_model.length > 50 
    ? `${deal.brand_model.substring(0, 50)}...` 
    : deal.brand_model;

  return (
    <div 
      className={`rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col h-full cursor-pointer group/card
        ${isTopTier 
          ? 'bg-blue-50/50 border-2 border-indigo-400 relative' 
          : 'bg-white border border-gray-200 hover:border-gray-300'
        } ${isExpanded ? 'ring-2 ring-indigo-200 transform scale-[1.01] z-10' : 'hover:-translate-y-1'}`}
      onClick={() => setIsExpanded(!isExpanded)}
    >
      
      {/* Product Image Area */}
      <div className="h-48 w-full bg-gray-100 relative overflow-hidden group">
        
        {/* Loading State: Animated Placeholder */}
        {imageStatus === 'loading' && (
           <div className="absolute inset-0 bg-gray-200 z-10 transition-opacity duration-500">
              <div className="w-full h-full bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 animate-pulse flex items-center justify-center">
                 <i className="fas fa-camera text-gray-300 text-4xl opacity-50"></i>
              </div>
           </div>
        )}

        {/* Error/Fallback State */}
        {imageStatus === 'error' && (
           <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100 text-gray-400 z-10">
             <div className="bg-white p-3 rounded-full shadow-sm mb-2">
                <i className={`fas ${getPlatformIcon()} text-2xl text-gray-300`}></i>
             </div>
             <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                {deal.brand_model.split(' ')[0]}
             </span>
           </div>
        )}

        {/* Real Image */}
        {imageUrl && (
            <img 
            src={imageUrl} 
            alt={deal.brand_model} 
            onLoad={() => setImageStatus('loaded')}
            onError={() => setImageStatus('error')}
            className={`w-full h-full object-cover relative z-0 transition-all duration-700 ease-in-out transform group-hover:scale-105 
                ${imageStatus === 'loaded' ? 'opacity-100 blur-0' : 'opacity-0 blur-sm'}`}
            />
        )}

        {/* Badges */}
        <div className="absolute top-2 left-2 z-20 flex flex-col items-start gap-1">
           {isTopTier && (
             <span className="px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider shadow-md bg-indigo-600 text-white flex items-center gap-1">
               <i className="fas fa-crown text-yellow-300"></i> Top Pick
             </span>
           )}
           <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider shadow-md flex items-center gap-2 ${getPlatformColor()}`}>
             <i className={`fas ${getPlatformIcon()}`}></i>
             {deal.platform}
           </span>
        </div>

        {/* Delivery Badge */}
        <div className="absolute bottom-2 right-2 z-20">
           <span className="px-2 py-1 rounded-md text-[10px] font-bold shadow-md bg-white/95 text-gray-800 backdrop-blur-sm border border-gray-100">
             <i className="fas fa-shipping-fast mr-1 text-green-600"></i>
             {deal.delivery_estimate}
           </span>
        </div>
        
        {/* Expand Hint Overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center z-30">
            {!isExpanded && (
                <div className="bg-white/90 text-gray-800 px-3 py-1 rounded-full text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0 shadow-lg">
                    {isExpanded ? 'Click to Collapse' : 'Click to Expand'}
                </div>
            )}
        </div>
      </div>

      <div className="p-5 flex-grow flex flex-col">
        {/* Header Section */}
        <div className="mb-4">
          <h3 
            className="text-xl font-bold text-gray-900 leading-tight mb-2"
            title={deal.brand_model}
          >
            {displayName}
          </h3>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="flex text-yellow-400 text-xs mr-2">
                {[...Array(5)].map((_, i) => (
                  <i key={i} className={`fas fa-star ${i < Math.round(deal.rating) ? '' : 'text-gray-200'}`}></i>
                ))}
              </div>
              <span className="text-xs text-gray-500 font-medium">{deal.rating.toFixed(1)}</span>
            </div>
             <div className={`font-bold text-lg ${deal.currency === 'USD' ? 'text-green-700' : 'text-purple-700'}`}>
                {deal.price_estimate}
             </div>
          </div>
        </div>
        
        {/* Comparison Details */}
        <div className="space-y-3 mb-4">
           <div className="flex items-start text-sm text-gray-600 bg-gray-50 p-2 rounded border border-gray-100">
            <i className="fas fa-not-equal mt-1 mr-2 text-red-400 w-4 text-center shrink-0"></i>
            <div>
              <span className="text-[10px] uppercase text-gray-400 font-bold block tracking-wide">Competes With</span>
              <span className="font-semibold text-gray-800">{deal.benchmark_rival}</span>
            </div>
          </div>

          <div className={`rounded-lg p-3 transition-all duration-300 ${isTopTier ? 'bg-indigo-50 border border-indigo-100' : 'bg-gray-50 border border-gray-100'}`}>
            <div className={`text-sm ${isTopTier ? 'text-indigo-900' : 'text-gray-800'}`}>
              <div className="flex items-start">
                <i className={`fas fa-info-circle mr-2 mt-1 shrink-0 ${isTopTier ? 'text-indigo-500' : 'text-gray-500'}`}></i>
                <div className="w-full">
                  <span className="font-bold text-xs uppercase opacity-75 block mb-1">Why it wins:</span>
                  {renderVerdict(deal.why_winner)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Expanded Content: Reviews & Links */}
        {isExpanded && (
          <div className="mt-2 mb-4 animate-[fadeIn_0.3s_ease-in-out]">
            
            {/* Review Summary Section */}
            {deal.review_summary && (
              <div className="mb-4 bg-gray-100 p-3 rounded-lg border-l-4 border-gray-400 italic text-gray-700 text-sm">
                 <p className="font-bold text-xs text-gray-500 not-italic uppercase mb-1 flex items-center">
                    <i className="fas fa-comments mr-2"></i> What the Internet Says
                 </p>
                 <p>"{deal.review_summary}"</p>
              </div>
            )}

            {/* Pros & Cons Section - Visually Enhanced */}
            {(deal.pros?.length > 0 || deal.cons?.length > 0) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 text-sm">
                {deal.pros?.length > 0 && (
                  <div className="bg-green-50/80 p-3 rounded-lg border border-green-200 shadow-sm">
                    <p className="font-bold text-green-800 mb-2 flex items-center uppercase text-xs tracking-wide">
                      <i className="fas fa-thumbs-up mr-2 text-green-600"></i> Global Pros
                    </p>
                    <ul className="space-y-1.5">
                      {deal.pros.map((pro, i) => (
                        <li key={i} className="flex items-start text-green-900 text-xs">
                           <i className="fas fa-check text-[10px] mt-1 mr-2 text-green-500 opacity-70"></i>
                           <span>{pro}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {deal.cons?.length > 0 && (
                  <div className="bg-red-50/80 p-3 rounded-lg border border-red-200 shadow-sm">
                    <p className="font-bold text-red-800 mb-2 flex items-center uppercase text-xs tracking-wide">
                      <i className="fas fa-thumbs-down mr-2 text-red-600"></i> Global Cons
                    </p>
                    <ul className="space-y-1.5">
                      {deal.cons.map((con, i) => (
                        <li key={i} className="flex items-start text-red-900 text-xs">
                          <i className="fas fa-times text-[10px] mt-1 mr-2 text-red-500 opacity-70"></i>
                          <span>{con}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <div className="pt-3 border-t border-gray-100 flex flex-col gap-2">
              <p className="text-xs text-gray-500 uppercase font-bold">Research Links</p>
              <div className="flex gap-3 flex-wrap">
                  <a 
                    href={`https://www.google.com/search?q=${encodeURIComponent(deal.brand_model + " official website")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-sm text-blue-600 hover:text-blue-800 flex items-center hover:underline bg-blue-50 px-3 py-2 rounded-full border border-blue-100 transition-colors hover:bg-blue-100"
                  >
                    <i className="fas fa-globe mr-2 text-xs"></i>
                    Official Site
                  </a>
                   <a 
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(deal.brand_model + " review")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-sm text-red-600 hover:text-red-800 flex items-center hover:underline bg-red-50 px-3 py-2 rounded-full border border-red-100 transition-colors hover:bg-red-100"
                  >
                    <i className="fab fa-youtube mr-2 text-xs"></i>
                    Video Reviews
                  </a>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer / Actions */}
      <div className="px-5 pb-5 mt-auto">
        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            <a 
              href={getProductUrl()} 
              target="_blank" 
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex-1 text-center bg-gray-900 hover:bg-gray-800 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 group flex items-center justify-center shadow-sm text-sm"
            >
              <i className={`fas ${getPlatformIcon()} mr-2 group-hover:scale-110 transition-transform`}></i>
              <span>Buy on {deal.platform}</span>
              <i className="fas fa-external-link-alt ml-2 group-hover:translate-x-1 transition-transform text-xs opacity-70"></i>
            </a>

            {/* Share Button with Dynamic Tooltip */}
             <button
              onClick={handleShare}
              className="flex-none w-12 flex items-center justify-center rounded-lg border-2 bg-white border-gray-200 text-gray-500 hover:border-gray-400 hover:text-gray-700 shadow-sm relative group/share"
            >
              <i className={`fas ${showShareFeedback ? 'fa-check text-green-500' : 'fa-share-alt'} text-lg`}></i>
              
              {showShareFeedback ? (
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-green-600 rounded opacity-100 transition-opacity whitespace-nowrap z-30 font-medium shadow-lg">
                  Copied!
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-green-600 rotate-45"></span>
                </span>
              ) : (
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 text-xs font-medium text-white bg-gray-900 rounded-md opacity-0 group-hover/share:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-xl z-20">
                  Copy Link to <span className="font-normal text-gray-300 ml-1">{deal.brand_model}</span>
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45"></span>
                </span>
              )}
            </button>

            <button
              onClick={toggleFavorite}
              className={`flex-none w-12 flex items-center justify-center rounded-lg border-2 transition-all duration-200 relative group/fav
                ${isFavorited 
                  ? 'bg-yellow-50 border-yellow-400 text-yellow-500 shadow-inner' 
                  : 'bg-white border-gray-200 text-gray-400 hover:border-gray-400 hover:text-gray-600 shadow-sm'
                }`}
              aria-label={isFavorited ? "Remove favorite" : "Add to favorites"}
            >
              <i className={`${isFavorited ? 'fas' : 'far'} fa-star text-lg transform group-active/fav:scale-90 transition-transform`}></i>
              <span className="absolute bottom-full right-0 mb-2 px-3 py-2 text-xs font-medium text-white bg-gray-900 rounded-md opacity-0 group-hover/fav:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-xl z-20 text-center">
                {isFavorited ? "Remove" : "Save"}
                <span className="absolute -bottom-1 right-4 w-2 h-2 bg-gray-900 rotate-45"></span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};