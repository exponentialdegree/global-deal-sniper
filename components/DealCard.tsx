import React from 'react';
export function DealCard({platform,url}:{platform:string;url:string}) {
  return <><strong>{platform}</strong> <a href={url} target="_blank" rel="noopener noreferrer">Check live listings ↗</a></>;
}
