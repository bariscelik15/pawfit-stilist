import React from 'react';
import { ANIMALS } from '../constants';
import { AnimalPreset } from '../types';

interface AnimalGridProps {
  selectedId: string | null;
  onSelect: (animal: AnimalPreset) => void;
}

export const AnimalGrid: React.FC<AnimalGridProps> = ({ selectedId, onSelect }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {ANIMALS.map((animal) => (
        <button
          key={animal.id}
          onClick={() => onSelect(animal)}
          className={`relative p-4 rounded-xl border-2 transition-all duration-200 flex flex-col items-center gap-2
            ${selectedId === animal.id 
              ? 'border-brand-500 bg-brand-50 shadow-md scale-105' 
              : 'border-slate-200 bg-white hover:border-brand-200 hover:shadow-sm'
            }`}
        >
          <span className="text-4xl filter drop-shadow-sm">{animal.emoji}</span>
          <span className={`font-medium ${selectedId === animal.id ? 'text-brand-700' : 'text-slate-600'}`}>
            {animal.name}
          </span>
          {selectedId === animal.id && (
            <div className="absolute top-2 right-2 w-4 h-4 bg-brand-500 rounded-full flex items-center justify-center">
              <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          )}
        </button>
      ))}
    </div>
  );
};