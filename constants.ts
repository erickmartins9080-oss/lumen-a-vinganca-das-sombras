
import { GameLanguage } from './types';

export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 450;

export const LANGUAGES: Record<string, GameLanguage> = {
  'pt-BR': {
    title: 'LUMEN: O Vulto da Luz',
    play: 'INICIAR JORNADA',
    story: 'HISTÓRIA',
    gameOver: 'A LUZ SE APAGOU...',
    tryAgain: 'TENTAR NOVAMENTE',
    bossWarning: 'UM MAL ANTIGO DESPERTA!',
    puzzleHint: 'A ORDEM DA LUZ REVELA O CAMINHO.',
    victory: 'VINGANÇA ALCANÇADA?',
    next: 'CONTINUAR'
  },
  'en-US': {
    title: 'LUMEN: The Shadow of Light',
    play: 'START JOURNEY',
    story: 'STORY',
    gameOver: 'THE LIGHT FADED...',
    tryAgain: 'RETRY',
    bossWarning: 'AN ANCIENT EVIL AWAKENS!',
    puzzleHint: 'THE ORDER OF LIGHT REVEALS THE WAY.',
    victory: 'VENGEANCE ATTAINED?',
    next: 'NEXT'
  }
};

export const DEFAULT_LANG = LANGUAGES['pt-BR'];

export const COLORS = {
  PLAYER: '#4a90e2',
  ENEMY: '#e94560',
  BOSS: '#800000',
  PROJECTILE: '#f9ed69',
  BG_DARK: '#16213e',
  ACCENT: '#0f3460'
};
