
export type GameState = 'MENU' | 'STORY' | 'PLAYING' | 'PUZZLE' | 'BOSS' | 'GAMEOVER' | 'VICTORY';

export interface Position {
  x: number;
  y: number;
}

export interface Entity {
  id: string;
  pos: Position;
  width: number;
  height: number;
  health: number;
  maxHealth: number;
  type: 'PLAYER' | 'ENEMY' | 'BOSS' | 'PROJECTILE';
}

export interface GameLanguage {
  title: string;
  play: string;
  story: string;
  gameOver: string;
  tryAgain: string;
  bossWarning: string;
  puzzleHint: string;
  victory: string;
  next: string;
}

export interface Dialogue {
  speaker: string;
  text: string;
  emotion: 'ANGRY' | 'SAD' | 'EVIL' | 'MYSTIC';
}

export interface PuzzleState {
  type: 'SEQUENCE' | 'LIGHT' | 'DOOR';
  solved: boolean;
  data: any;
}
