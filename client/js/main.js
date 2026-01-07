/**
 * Slot Game - Main Entry Point
 * 
 * ARCHITECTURE OVERVIEW:
 * ======================
 * 
 * This is a properly architected slot game that follows real online casino patterns:
 * 
 * CLIENT (Phaser 3):
 * - Renders symbols and animations
 * - Handles user input
 * - Displays wins
 * - NEVER determines outcomes
 * 
 * SERVER (Node.js):
 * - Generates random outcomes (RNG)
 * - Calculates wins
 * - Manages player balance
 * - Returns complete spin results
 * 
 * FLOW:
 * 1. Client sends spin request with bet amount
 * 2. Server validates bet, generates outcome, calculates wins
 * 3. Server returns: final symbol grid, wins, new balance
 * 4. Client animates reels to show server-determined result
 * 5. Client displays wins
 * 
 * This separation is CRITICAL for regulated gambling:
 * - Prevents client manipulation
 * - Enables audit trails
 * - Ensures RNG integrity
 * - Supports responsible gambling controls
 */

import BootScene from './scenes/BootScene.js';
import GameScene from './scenes/GameScene.js';

/**
 * Phaser Game Configuration
 */
const config = {
    type: Phaser.AUTO, // Will use WebGL if available, Canvas fallback
    
    width: 800,
    height: 600,
    
    parent: 'game-container',
    
    backgroundColor: '#1a1a2e',
    
    // Scene list
    scene: [
        BootScene,
        GameScene
    ],
    
    // Rendering settings
    render: {
        pixelArt: false,
        antialias: true,
        roundPixels: true
    },
    
    // Scale configuration
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    
    // Disable physics (not needed for slots)
    physics: {
        default: null
    }
};

/**
 * Initialize and start the game
 */
window.addEventListener('load', () => {
    console.log('[Main] Starting Slot Game...');
    console.log('[Main] Phaser Version:', Phaser.VERSION);
    
    // Create game instance
    const game = new Phaser.Game(config);
    
    // Expose for debugging (remove in production)
    window.game = game;
    
    console.log('[Main] Game instance created');
});

/**
 * Handle visibility changes (pause when tab hidden)
 */
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        console.log('[Main] Tab hidden - game paused');
    } else {
        console.log('[Main] Tab visible - game resumed');
    }
});
