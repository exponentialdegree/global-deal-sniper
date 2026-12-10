import React from 'react';
import { DealCard } from './DealCard';
export function DealGrid({links}:{links:Array<{platform:string;url:string}>}) {
  return <ul>{links.map(link => <li key={link.platform}><DealCard {...link}/></li>)}</ul>;
}
