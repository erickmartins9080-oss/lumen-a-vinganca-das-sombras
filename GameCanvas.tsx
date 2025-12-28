
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS } from '../constants';
import { Entity, GameState } from '../types';

interface GameCanvasProps {
  gameState: GameState;
  onGameOver: () => void;
  onVictory: () => void;
  onPuzzleTrigger: () => void;
  onBossTrigger: () => void;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ 
  gameState, 
  onGameOver, 
  onVictory, 
  onPuzzleTrigger, 
  onBossTrigger 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  const [entities, setEntities] = useState<Entity[]>([]);
  const [score, setScore] = useState(0);
  
  // Game state references to avoid stale closures in loop
  const playerRef = useRef<Entity>({
    id: 'player',
    pos: { x: 50, y: 200 },
    width: 30,
    height: 20,
    health: 100,
    maxHealth: 100,
    type: 'PLAYER'
  });
  const obstaclesRef = useRef<any[]>([]);
  const projectilesRef = useRef<any[]>([]);
  const frameCount = useRef(0);

  const handleInput = useCallback(() => {
    if (gameState !== 'PLAYING' && gameState !== 'BOSS') return;
    // Flappy-style jump or dash
    playerRef.current.pos.y -= 40;
    if (playerRef.current.pos.y < 0) playerRef.current.pos.y = 0;

    // Shoot projectile
    projectilesRef.current.push({
      x: playerRef.current.pos.x + 30,
      y: playerRef.current.pos.y + 10,
      vx: 7,
      color: COLORS.PROJECTILE
    });
  }, [gameState]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') handleInput();
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('touchstart', handleInput);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('touchstart', handleInput);
    };
  }, [handleInput]);

  const update = () => {
    if (gameState !== 'PLAYING' && gameState !== 'BOSS') return;

    frameCount.current++;
    
    // Physics
    playerRef.current.pos.y += 2.5; // Gravity
    if (playerRef.current.pos.y > CANVAS_HEIGHT - 20) {
      onGameOver();
      return;
    }

    // Spawn obstacles/enemies
    if (frameCount.current % 100 === 0 && gameState === 'PLAYING') {
      const h = Math.random() * 200 + 50;
      obstaclesRef.current.push({
        x: CANVAS_WIDTH,
        y: Math.random() > 0.5 ? 0 : CANVAS_HEIGHT - h,
        w: 40,
        h: h,
        type: 'PILLAR'
      });
    }

    // Update Projectiles
    projectilesRef.current = projectilesRef.current.filter(p => {
      p.x += p.vx;
      return p.x < CANVAS_WIDTH;
    });

    // Update Obstacles
    obstaclesRef.current = obstaclesRef.current.filter(o => {
      o.x -= 3;
      
      // Collision Player
      if (
        playerRef.current.pos.x < o.x + o.w &&
        playerRef.current.pos.x + playerRef.current.width > o.x &&
        playerRef.current.pos.y < o.y + o.h &&
        playerRef.current.pos.y + playerRef.current.height > o.y
      ) {
        onGameOver();
      }

      return o.x + o.w > 0;
    });

    // Puzzle Trigger (Arbitrary score)
    if (frameCount.current === 500) {
        onPuzzleTrigger();
    }
    
    // Boss Trigger
    if (frameCount.current === 1200) {
        onBossTrigger();
    }
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Background stars/particles
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    for(let i=0; i<20; i++) {
        ctx.fillRect((Math.sin(frameCount.current*0.01 + i)*CANVAS_WIDTH)%CANVAS_WIDTH, (i*30)%CANVAS_HEIGHT, 2, 2);
    }

    // Draw Player (The Bird of Light)
    ctx.fillStyle = COLORS.PLAYER;
    ctx.shadowBlur = 15;
    ctx.shadowColor = COLORS.PLAYER;
    ctx.beginPath();
    ctx.ellipse(
      playerRef.current.pos.x + 15,
      playerRef.current.pos.y + 10,
      15, 10, 0, 0, Math.PI * 2
    );
    ctx.fill();
    // Wing
    ctx.fillStyle = '#fff';
    ctx.fillRect(playerRef.current.pos.x + 5, playerRef.current.pos.y + (Math.sin(frameCount.current*0.2)*5), 10, 5);
    ctx.shadowBlur = 0;

    // Draw Obstacles
    ctx.fillStyle = COLORS.ACCENT;
    obstaclesRef.current.forEach(o => {
      ctx.fillRect(o.x, o.y, o.w, o.h);
      // Demon eyes on pillars
      ctx.fillStyle = COLORS.ENEMY;
      ctx.fillRect(o.x + 10, o.y + o.h/2, 4, 4);
      ctx.fillRect(o.x + 25, o.y + o.h/2, 4, 4);
      ctx.fillStyle = COLORS.ACCENT;
    });

    // Draw Projectiles
    projectilesRef.current.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = p.color;
      ctx.fillRect(p.x, p.y, 10, 4);
      ctx.shadowBlur = 0;
    });
  };

  const loop = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    update();
    draw(ctx);
    requestRef.current = requestAnimationFrame(loop);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState]);

  return (
    <div className="canvas-container">
      <canvas 
        ref={canvasRef} 
        id="game-canvas" 
        width={CANVAS_WIDTH} 
        height={CANVAS_HEIGHT}
        className="border-4 border-blue-900 rounded-lg"
      />
    </div>
  );
};

export default GameCanvas;
