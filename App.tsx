
import React, { useState, useEffect, useCallback } from 'react';
import GameCanvas from './components/GameCanvas';
import AudioPlayer from './components/AudioPlayer';
import { GameState, GameLanguage, Dialogue } from './types';
import { LANGUAGES, DEFAULT_LANG } from './constants';
import { generateStoryTwist, generateEnemyReactions } from './services/geminiService';
import { Shield, Play, BookOpen, RotateCcw, ArrowRight, Zap, Ghost } from 'lucide-react';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('MENU');
  const [lang, setLang] = useState<GameLanguage>(DEFAULT_LANG);
  const [storyTwist, setStoryTwist] = useState<string>('');
  const [dialogues, setDialogues] = useState<Dialogue[]>([]);
  const [currentDialogueIdx, setCurrentDialogueIdx] = useState(0);
  const [puzzleSolved, setPuzzleSolved] = useState(false);

  useEffect(() => {
    const userLang = navigator.language;
    if (LANGUAGES[userLang]) {
      setLang(LANGUAGES[userLang]);
    }
    
    // Pre-fetch story twist
    generateStoryTwist(userLang === 'pt-BR' ? 'pt-BR' : 'en-US').then(setStoryTwist);
  }, []);

  const startGame = () => setGameState('PLAYING');
  const showStory = () => setGameState('STORY');
  
  const handlePuzzleTrigger = () => {
      setGameState('PUZZLE');
  };

  const handleBossTrigger = () => {
      generateEnemyReactions("O pássaro chegou ao trono das sombras").then(res => {
          setDialogues(res);
          setGameState('BOSS');
      });
  };

  const solvePuzzle = () => {
      setPuzzleSolved(true);
      setTimeout(() => {
          setGameState('PLAYING');
      }, 1500);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black text-white pixel-font">
      <AudioPlayer isPlaying={gameState !== 'MENU'} />

      {/* Main Game Surface */}
      {(gameState === 'PLAYING' || gameState === 'BOSS' || gameState === 'PUZZLE') && (
        <GameCanvas 
          gameState={gameState} 
          onGameOver={() => setGameState('GAMEOVER')}
          onVictory={() => setGameState('VICTORY')}
          onPuzzleTrigger={handlePuzzleTrigger}
          onBossTrigger={handleBossTrigger}
        />
      )}

      {/* UI Overlays */}
      {gameState === 'MENU' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 z-50">
          <h1 className="text-4xl md:text-6xl text-center mb-12 animate-glow text-blue-400 gothic-font">
            {lang.title}
          </h1>
          <div className="flex flex-col gap-6 w-64">
            <button 
              onClick={startGame}
              className="group flex items-center justify-center gap-3 bg-blue-700 hover:bg-blue-600 p-4 rounded-lg transition-all border-b-4 border-blue-900 active:border-b-0 active:translate-y-1"
            >
              <Play className="w-6 h-6" />
              <span>{lang.play}</span>
            </button>
            <button 
              onClick={showStory}
              className="flex items-center justify-center gap-3 bg-slate-800 hover:bg-slate-700 p-4 rounded-lg transition-all border-b-4 border-slate-900 active:border-b-0 active:translate-y-1"
            >
              <BookOpen className="w-6 h-6" />
              <span>{lang.story}</span>
            </button>
          </div>
          <p className="mt-12 text-xs text-slate-500 opacity-50">Vingue seu irmão. Recupere a Luz.</p>
        </div>
      )}

      {gameState === 'STORY' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950 p-8 z-50 text-center">
          <h2 className="text-2xl mb-8 text-blue-300">O INÍCIO DO FIM</h2>
          <div className="max-w-2xl gothic-font text-xl leading-relaxed space-y-4">
            <p>Seu irmão, Lux, era a luz mais brilhante da floresta celestial.</p>
            <p className="text-red-400">Até que as sombras rastejaram do abismo.</p>
            <p>Eles não apenas o mataram... eles o devoraram.</p>
            <p className="italic text-slate-400">"{storyTwist}"</p>
          </div>
          <button 
            onClick={startGame}
            className="mt-12 bg-blue-600 px-8 py-4 rounded hover:bg-blue-500 flex items-center gap-2"
          >
            <span>{lang.next}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {gameState === 'PUZZLE' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-blue-900/40 backdrop-blur-sm z-40">
          <div className="bg-slate-900 p-8 rounded-xl border-2 border-blue-400 max-w-sm text-center">
            <Zap className="w-12 h-12 mx-auto mb-4 text-yellow-400 animate-bounce" />
            <h3 className="text-lg mb-4">{lang.puzzleHint}</h3>
            <div className="grid grid-cols-3 gap-4 mb-6">
                {[1, 2, 3].map(i => (
                    <button 
                        key={i} 
                        onClick={solvePuzzle}
                        className="w-16 h-16 bg-blue-800 rounded border-b-4 border-blue-950 hover:bg-blue-700 active:translate-y-1"
                    />
                ))}
            </div>
            {puzzleSolved && <p className="text-green-400 animate-pulse">PORTAL ABERTO!</p>}
          </div>
        </div>
      )}

      {gameState === 'BOSS' && dialogues.length > 0 && (
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 z-50">
            <div className="bg-slate-900/90 p-6 rounded-lg border-2 border-red-600 flex gap-4">
                <div className="w-16 h-16 bg-red-900 rounded-full flex items-center justify-center border-2 border-red-500 shrink-0">
                    <Ghost className="w-8 h-8 text-red-200" />
                </div>
                <div>
                    <h4 className="text-red-500 text-sm mb-1">{dialogues[currentDialogueIdx]?.speaker}</h4>
                    <p className="gothic-font text-lg italic">"{dialogues[currentDialogueIdx]?.text}"</p>
                    <button 
                        onClick={() => {
                            if (currentDialogueIdx < dialogues.length - 1) {
                                setCurrentDialogueIdx(p => p + 1);
                            } else {
                                setDialogues([]);
                                // Stay in BOSS state but hide dialogue
                            }
                        }}
                        className="mt-2 text-xs text-blue-400 flex items-center gap-1"
                    >
                        <span>{lang.next}</span>
                        <ArrowRight className="w-3 h-3" />
                    </button>
                </div>
            </div>
          </div>
      )}

      {gameState === 'GAMEOVER' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-950/90 z-50 animate-in fade-in duration-700">
          <h2 className="text-4xl text-red-500 mb-8">{lang.gameOver}</h2>
          <button 
            onClick={() => window.location.reload()}
            className="bg-white text-black px-8 py-4 rounded hover:bg-slate-200 flex items-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            <span>{lang.tryAgain}</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default App;
