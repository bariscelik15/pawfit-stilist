import React, { useState, useRef } from 'react';
import { ANIMALS } from './constants';
import { ActionType, AnimalPreset, AppState } from './types';
import { UploadZone } from './components/UploadZone';
import { AnimalGrid } from './components/AnimalGrid';
import { generateAnimalImage } from './services/geminiService';

const ACTION_LABELS: Record<ActionType, string> = {
  [ActionType.WEAR]: 'Giyinsin',
  [ActionType.HOLD]: 'Elinde Tutsun',
  [ActionType.NEXT_TO]: 'Yanında Dursun'
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    uploadedImage: null,
    mimeType: 'image/png',
    selectedAnimal: null,
    selectedAction: ActionType.WEAR,
    isGenerating: false,
    result: null,
    error: null,
  });

  const resultSectionRef = useRef<HTMLDivElement>(null);

  const handleImageSelected = (base64: string, mimeType: string) => {
    setState(prev => ({ 
      ...prev, 
      uploadedImage: base64, 
      mimeType,
      result: null,
      error: null
    }));
  };

  const handleAnimalSelect = (animal: AnimalPreset) => {
    setState(prev => ({ ...prev, selectedAnimal: animal.id }));
  };

  const handleActionSelect = (action: ActionType) => {
    setState(prev => ({ ...prev, selectedAction: action }));
  };

  const handleGenerate = async () => {
    if (!state.uploadedImage || !state.selectedAnimal) return;

    const animal = ANIMALS.find(a => a.id === state.selectedAnimal);
    if (!animal) return;

    setState(prev => ({ ...prev, isGenerating: true, error: null, result: null }));

    try {
      const result = await generateAnimalImage(
        state.uploadedImage,
        state.mimeType,
        animal,
        state.selectedAction
      );
      
      setState(prev => ({ ...prev, result, isGenerating: false }));
      
      // Scroll to result after a short delay for render
      setTimeout(() => {
        resultSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);

    } catch (err: any) {
      setState(prev => ({ 
        ...prev, 
        isGenerating: false, 
        error: err.message || "Bir şeyler ters gitti. Lütfen tekrar deneyin." 
      }));
    }
  };

  const handleReset = () => {
    setState({
        uploadedImage: null,
        mimeType: 'image/png',
        selectedAnimal: null,
        selectedAction: ActionType.WEAR,
        isGenerating: false,
        result: null,
        error: null,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const canGenerate = state.uploadedImage && state.selectedAnimal && !state.isGenerating;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 pb-20">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-purple-100">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-3xl">🐾</span>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-brand-500 to-purple-600 bg-clip-text text-transparent">
              PawFit Stilist
            </h1>
          </div>
          {process.env.API_KEY ? (
             <span className="text-xs font-semibold px-2 py-1 bg-green-100 text-green-700 rounded-full">Hazır</span>
          ) : (
             <span className="text-xs font-semibold px-2 py-1 bg-red-100 text-red-700 rounded-full">API Anahtarı Eksik</span>
          )}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-12">
        
        {/* Step 1: Upload */}
        <section className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center font-bold">1</div>
            <h2 className="text-xl font-bold text-slate-800">Bir Nesne Yükle</h2>
          </div>
          <p className="text-slate-600 text-sm ml-11">
            Hayvanın etkileşime girmesini istediğiniz bir eşya seçin (örneğin; atkı, güneş gözlüğü, kahve fincanı).
          </p>
          <div className="ml-11">
            <UploadZone 
              onImageSelected={handleImageSelected} 
              currentImage={state.uploadedImage}
            />
          </div>
        </section>

        {/* Step 2: Select Animal */}
        <section className={`space-y-4 transition-opacity duration-500 ${!state.uploadedImage ? 'opacity-50 pointer-events-none grayscale' : 'opacity-100'}`}>
           <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center font-bold">2</div>
            <h2 className="text-xl font-bold text-slate-800">Sevimli Bir Hayvan Seç</h2>
          </div>
          <div className="ml-11">
            <AnimalGrid 
              selectedId={state.selectedAnimal} 
              onSelect={handleAnimalSelect} 
            />
          </div>
        </section>

        {/* Step 3: Select Action */}
        <section className={`space-y-4 transition-opacity duration-500 ${!state.selectedAnimal ? 'opacity-50 pointer-events-none grayscale' : 'opacity-100'}`}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center font-bold">3</div>
            <h2 className="text-xl font-bold text-slate-800">Etkileşim Türünü Seç</h2>
          </div>
          <div className="ml-11 flex gap-4">
            {(Object.values(ActionType) as ActionType[]).map((action) => (
              <button
                key={action}
                onClick={() => handleActionSelect(action)}
                className={`flex-1 py-3 px-4 rounded-xl border-2 font-medium capitalize transition-all
                  ${state.selectedAction === action 
                    ? 'border-brand-500 bg-brand-500 text-white shadow-lg transform -translate-y-0.5' 
                    : 'border-slate-200 bg-white text-slate-600 hover:border-brand-300'}`}
              >
                {ACTION_LABELS[action]}
              </button>
            ))}
          </div>
        </section>

        {/* Generate Button */}
        <div className="pt-4 flex justify-center">
            <button
                onClick={handleGenerate}
                disabled={!canGenerate}
                className={`w-full max-w-sm py-4 rounded-full font-bold text-lg shadow-xl transition-all
                    ${canGenerate 
                        ? 'bg-gradient-to-r from-brand-500 to-purple-600 text-white hover:scale-105 hover:shadow-2xl' 
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
            >
                {state.isGenerating ? (
                    <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Sihir Yapılıyor...
                    </span>
                ) : "Sihri Yarat ✨"}
            </button>
        </div>

        {/* Error Message */}
        {state.error && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-center">
                {state.error}
            </div>
        )}

        {/* Result Section */}
        {state.result && (
            <div ref={resultSectionRef} className="border-t border-purple-100 pt-12 animate-fade-in-up">
                <h2 className="text-3xl font-bold text-center text-slate-800 mb-8">
                    İşte sevimli arkadaşın! 🎉
                </h2>
                
                <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-100">
                    <div className="aspect-square w-full rounded-xl overflow-hidden bg-slate-50 relative group">
                        {state.result.imageUrl ? (
                           <>
                            <img 
                                src={state.result.imageUrl} 
                                alt="Generated Animal" 
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors pointer-events-none" />
                            <a 
                                href={state.result.imageUrl} 
                                download="pawfit-stilist-resim.png"
                                className="absolute bottom-4 right-4 bg-white text-slate-800 px-4 py-2 rounded-full font-medium shadow-lg opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0 hover:bg-brand-50"
                            >
                                Görseli İndir
                            </a>
                           </>
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400">
                                Görsel oluşturulamadı. Tekrar deneyin.
                            </div>
                        )}
                    </div>
                    
                    {state.result.text && (
                        <div className="mt-6 p-4 bg-purple-50 rounded-xl text-purple-900 text-sm">
                            <span className="font-semibold block mb-1">Yapay Zeka Notu:</span>
                            {state.result.text}
                        </div>
                    )}

                    <div className="mt-8 flex justify-center">
                        <button 
                            onClick={handleReset}
                            className="text-slate-500 hover:text-brand-500 font-medium transition-colors"
                        >
                            Yeni Bir Hayvanla Baştan Başla
                        </button>
                    </div>
                </div>
            </div>
        )}

      </main>
    </div>
  );
};

export default App;