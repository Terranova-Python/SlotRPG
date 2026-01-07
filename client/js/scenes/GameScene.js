/**
 * Game Scene
 * 
 * Main game scene - coordinates all game components.
 * 
 * ARCHITECTURE SUMMARY:
 * =====================
 * 
 * 1. User clicks SPIN
 * 2. Client sends bet to server (POST /api/spin)
 * 3. Server:
 *    - Validates bet
 *    - Deducts from balance
 *    - Generates random stop positions (RNG)
 *    - Evaluates wins
 *    - Returns complete result
 * 4. Client receives result
 * 5. Client starts spin animation (visual only)
 * 6. Client stops reels on server-provided symbols
 * 7. Client displays win if any
 * 
 * The client NEVER determines outcomes.
 * All randomness and math happens server-side.
 */

import ServerAPI from '../services/ServerAPI.js';
import ReelSet from '../components/ReelSet.js';
import UI from '../components/UI.js';
import Character from '../components/Character.js';

export default class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }
    
    /**
     * Preload symbol images (optional - falls back to text if not found)
     */
    preload() {
        // Symbol image paths - these are optional
        const symbolImages = {
            'symbol_wild': 'assets/symbols/wild.png',
            'symbol_scatter': 'assets/symbols/scatter.png',
            'symbol_ace': 'assets/symbols/ace.png',
            'symbol_king': 'assets/symbols/king.png',
            'symbol_queen': 'assets/symbols/queen.png',
            'symbol_jack': 'assets/symbols/jack.png',
            'symbol_ten': 'assets/symbols/ten.png'
        };
        
        // Try to load each symbol image - silently fail if not found
        Object.entries(symbolImages).forEach(([key, path]) => {
            this.load.image(key, path);
        });
        
        // Character sprite sheets
        // Wizard sprite: 2286x2064 total, 6x6 grid = 36 frames
        // Frame size: 2286/6 = 381px wide, 2064/6 = 344px tall
        this.load.spritesheet('char_mage', 
            'assets/characters/wizard.png',
            { frameWidth: 381, frameHeight: 344 }
        );
        
        // Other characters (if sprites exist)
        this.load.spritesheet('char_warrior', 
            'assets/characters/warrior.png',
            { frameWidth: 256, frameHeight: 256 }
        );
        this.load.spritesheet('char_rogue', 
            'assets/characters/rogue.png',
            { frameWidth: 256, frameHeight: 256 }
        );
        
        // Don't fail on missing images - we have text fallback
        this.load.on('loaderror', (file) => {
            console.log(`[GameScene] Optional asset not found: ${file.key} - using fallback`);
        });
    }
    
    create() {
        console.log('[GameScene] Creating...');
        
        // Get config from registry (loaded in BootScene)
        this.gameConfig = this.registry.get('gameConfig');
        this.playerData = this.registry.get('playerData');
        
        // Game state
        this.isSpinning = false;
        this.pendingResult = null;
        
        // Create game components
        this.createBackground();
        this.createReelSet();
        this.createUI();
        this.createParticles();
        
        // Set initial state
        this.ui.setBalance(this.playerData.balance);
        
        // Set default symbols
        this.setInitialSymbols();
        
        console.log('[GameScene] Ready');
    }
    
    /**
     * Create background elements - RPG dungeon style
     */
    createBackground() {
        const { width, height } = this.cameras.main;
        
        // Base dungeon color
        const bgGraphics = this.add.graphics();
        bgGraphics.fillStyle(0x16213e, 1);
        bgGraphics.fillRect(0, 0, width, height);
        
        // Stone floor pattern
        this.createStoneFloor(width, height);
        
        // Torches on sides
        this.createTorches(width, height);
        
        // RPG-style decorative frame
        this.createRPGFrame(width, height);
    }
    
    /**
     * Create stone floor/wall pattern
     */
    createStoneFloor(width, height) {
        const graphics = this.add.graphics();
        
        // Draw brick pattern
        const brickW = 64;
        const brickH = 32;
        
        for (let y = 0; y < height; y += brickH) {
            const offset = (Math.floor(y / brickH) % 2) * (brickW / 2);
            for (let x = -brickW; x < width + brickW; x += brickW) {
                // Brick background
                graphics.fillStyle(0x1a1a2e, 0.6);
                graphics.fillRect(x + offset, y, brickW - 2, brickH - 2);
                
                // Brick highlight (top-left)
                graphics.fillStyle(0x252545, 0.4);
                graphics.fillRect(x + offset, y, brickW - 2, 2);
                graphics.fillRect(x + offset, y, 2, brickH - 2);
                
                // Brick shadow (bottom-right)
                graphics.fillStyle(0x0a0a15, 0.5);
                graphics.fillRect(x + offset, y + brickH - 4, brickW - 2, 2);
                graphics.fillRect(x + offset + brickW - 4, y, 2, brickH - 2);
            }
        }
    }
    
    /**
     * Create animated torch effects
     */
    createTorches(width, height) {
        // Left torch
        this.createTorch(30, 150);
        this.createTorch(30, 400);
        
        // Right torch
        this.createTorch(width - 30, 150);
        this.createTorch(width - 30, 400);
    }
    
    /**
     * Create a single torch with flickering effect
     */
    createTorch(x, y) {
        // Torch bracket
        const bracket = this.add.graphics();
        bracket.fillStyle(0x3d2817, 1);
        bracket.fillRect(x - 8, y, 16, 40);
        bracket.fillStyle(0x5c3d21, 1);
        bracket.fillRect(x - 6, y + 2, 12, 36);
        
        // Flame glow
        const glow = this.add.graphics();
        glow.fillStyle(0xff9329, 0.3);
        glow.fillCircle(x, y - 10, 40);
        glow.fillStyle(0xff6b00, 0.2);
        glow.fillCircle(x, y - 10, 60);
        
        // Animate glow
        this.tweens.add({
            targets: glow,
            alpha: 0.6,
            scaleX: 1.1,
            scaleY: 1.1,
            duration: 200 + Math.random() * 300,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        // Flame particles
        for (let i = 0; i < 3; i++) {
            const flame = this.add.circle(x, y - 15, 4 + Math.random() * 4, 0xffaa00, 0.8);
            
            this.tweens.add({
                targets: flame,
                y: y - 30 - Math.random() * 20,
                alpha: 0,
                scale: 0.5,
                duration: 500 + Math.random() * 500,
                repeat: -1,
                delay: i * 200
            });
        }
    }
    
    /**
     * Create RPG-style decorative frame
     */
    createRPGFrame(width, height) {
        const frame = this.add.graphics();
        
        // Outer border
        frame.lineStyle(4, 0x5c3d21, 1);
        frame.strokeRect(10, 10, width - 20, height - 20);
        
        // Inner border
        frame.lineStyle(2, 0x3d2817, 1);
        frame.strokeRect(16, 16, width - 32, height - 32);
        
        // Corner decorations
        const corners = [
            { x: 10, y: 10 },
            { x: width - 10, y: 10 },
            { x: 10, y: height - 10 },
            { x: width - 10, y: height - 10 }
        ];
        
        corners.forEach(corner => {
            frame.fillStyle(0x8b5a2b, 1);
            frame.fillCircle(corner.x, corner.y, 8);
            frame.fillStyle(0xcd853f, 1);
            frame.fillCircle(corner.x, corner.y, 5);
            frame.fillStyle(0xffd700, 0.5);
            frame.fillCircle(corner.x - 1, corner.y - 1, 2);
        });
        
        // Title banner at top
        this.createTitleBanner(width);
    }
    
    /**
     * Create title banner
     */
    createTitleBanner(width) {
        // Banner background
        const banner = this.add.graphics();
        banner.fillStyle(0x2d1f14, 1);
        banner.fillRect(width / 2 - 150, 20, 300, 50);
        
        // Banner border
        banner.lineStyle(3, 0x8b5a2b, 1);
        banner.strokeRect(width / 2 - 150, 20, 300, 50);
        
        // Banner inner highlight
        banner.lineStyle(1, 0xcd853f, 0.5);
        banner.strokeRect(width / 2 - 146, 24, 292, 42);
        
        // Title text
        const title = this.add.text(width / 2, 45, 'SLOT RPG', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '20px',
            color: '#ffd700',
            stroke: '#8b4513',
            strokeThickness: 4
        });
        title.setOrigin(0.5, 0.5);
        
        // Gold shimmer effect on title
        this.tweens.add({
            targets: title,
            alpha: 0.8,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }
    
    /**
     * Create floating ambient particles - magical sparkles
     */
    createAmbientParticles() {
        const { width, height } = this.cameras.main;
        
        // Create magical floating sparkles
        for (let i = 0; i < 20; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height;
            const size = Math.random() * 2 + 1;
            const alpha = Math.random() * 0.4 + 0.2;
            
            // RPG magical colors - gold, green, cyan
            const colors = [0xffd700, 0x90ee90, 0x87ceeb, 0xffa500];
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            const particle = this.add.circle(x, y, size, color, alpha);
            
            // Floating animation
            this.tweens.add({
                targets: particle,
                y: y + (Math.random() * 40 - 20),
                alpha: alpha * 0.5,
                duration: 2000 + Math.random() * 3000,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                delay: Math.random() * 2000
            });
        }
    }
    
    /**
     * Create the reel set
     */
    createReelSet() {
        // Position reels in center of screen
        const reelSetX = 75;
        const reelSetY = 135;
        
        this.reelSet = new ReelSet(this, reelSetX, reelSetY);
    }
    
    /**
     * Create UI elements
     */
    createUI() {
        this.ui = new UI(this, this.gameConfig);
        
        // Wire up spin callback
        this.ui.onSpin = () => this.handleSpinRequest();
    }
    
    /**
     * Create the character companion on the right side
     */
    createCharacter() {
        const { width, height } = this.cameras.main;
        
        // Position character outside game field, on far right
        const charX = width - 85;
        const charY = height / 2 - 50;
        
        this.character = new Character(this, charX, charY);
    }
    
    /**
     * Create particle emitter for win celebrations
     */
    createParticles() {
        // Create a simple particle texture
        const particleGraphics = this.make.graphics({ x: 0, y: 0, add: false });
        particleGraphics.fillStyle(0xffffff, 1);
        particleGraphics.fillCircle(8, 8, 8);
        particleGraphics.generateTexture('particle', 16, 16);
        particleGraphics.destroy();
        
        // Create emitter (inactive until win)
        this.winEmitter = this.add.particles(0, 0, 'particle', {
            speed: { min: 100, max: 300 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.6, end: 0 },
            lifespan: 1500,
            gravityY: 200,
            tint: [0xfbbf24, 0x7c3aed, 0x06b6d4, 0xec4899],
            emitting: false
        });
    }
    
    /**
     * Set initial/demo symbols
     */
    setInitialSymbols() {
        // Default display before first spin
        const defaultGrid = [
            ['A', 'K', 'Q'],
            ['K', 'W', 'J'],
            ['Q', 'J', '10'],
            ['J', '10', 'A'],
            ['10', 'A', 'K']
        ];
        
        this.reelSet.setSymbols(defaultGrid);
    }
    
    /**
     * Handle spin button press
     * 
     * CRITICAL FLOW:
     * 1. Disable UI
     * 2. Request spin from server (THIS IS WHERE OUTCOME IS DETERMINED)
     * 3. Start visual spin
     * 4. Wait for server response
     * 5. Stop reels on server result
     * 6. Display wins
     * 7. Re-enable UI
     */
    async handleSpinRequest() {
        if (this.isSpinning) {
            console.log('[GameScene] Spin already in progress');
            return;
        }
        
        console.log('[GameScene] Spin requested');
        
        // Check if player has enough balance
        const totalBet = this.ui.getTotalBet();
        if (this.playerData.balance < totalBet) {
            console.log('[GameScene] Insufficient balance');
            this.showMessage('Insufficient balance!', 0xef4444);
            return;
        }
        
        // Lock UI
        this.isSpinning = true;
        this.ui.disableSpin();
        this.ui.setWin(0);
        
        try {
            // === CRITICAL: SERVER DETERMINES OUTCOME ===
            // The spin result is determined BEFORE we start the animation
            const lineBet = this.ui.getLineBet();
            
            console.log('[GameScene] Requesting spin from server...');
            const spinResult = await ServerAPI.spin(lineBet);
            console.log('[GameScene] Server response:', spinResult);
            
            // Update balance immediately (bet deducted)
            this.playerData.balance = spinResult.balance.after - spinResult.balance.win;
            this.ui.setBalance(this.playerData.balance);
            
            // Store result for when reels stop
            this.pendingResult = spinResult;
            
            // Character reacts to spin
            if (this.character) {
                this.character.setState('spin');
            }
            
            // Start visual spin animation
            this.reelSet.startSpin();
            
            // Wait a moment for visual effect, then stop on server result
            await this.delay(800);
            
            // Stop reels on the server-provided symbols
            await this.reelSet.stopSpin(spinResult.result.displayGrid);
            
            // Process the result
            await this.processSpinResult(spinResult);
            
        } catch (error) {
            console.error('[GameScene] Spin error:', error);
            this.showMessage('Error: ' + error.message, 0xef4444);
            
            // Try to refresh player data
            try {
                const status = await ServerAPI.getPlayerStatus();
                this.playerData = status;
                this.ui.setBalance(status.balance);
            } catch (e) {
                console.error('[GameScene] Failed to refresh player status');
            }
        }
        
        // Unlock UI
        this.isSpinning = false;
        this.ui.enableSpin();
        this.pendingResult = null;
    }
    
    /**
     * Process spin result after reels stop
     * @param {object} result - Server spin result
     */
    async processSpinResult(result) {
        const { totalWin, lineWins, scatterWin } = result.result;
        
        // Update final balance (with win)
        this.playerData.balance = result.balance.after;
        this.ui.setBalance(result.balance.after);
        
        if (totalWin > 0) {
            console.log(`[GameScene] WIN: ${totalWin}`);
            
            // Character celebrates win!
            if (this.character) {
                this.character.setState('win');
            }
            
            // Display win amount
            this.ui.setWin(totalWin);
            
            // Highlight winning positions
            if (lineWins && lineWins.length > 0) {
                this.reelSet.highlightWins(lineWins);
            }
            
            if (scatterWin) {
                this.reelSet.highlightScatters(scatterWin.positions);
            }
            
            // Particle celebration
            this.celebrateWin(totalWin, result.balance.bet);
            
            // Show big win for large wins (10x bet or more)
            if (totalWin >= result.balance.bet * 10) {
                this.ui.showBigWin(totalWin);
            }
            
            // Wait for win animations
            await this.delay(1500);
            
            // Character returns to idle
            if (this.character) {
                this.character.resetToIdle();
            }
        } else {
            // Character shows disappointment on loss
            if (this.character) {
                this.character.setState('lose');
            }
        }
    }
    
    /**
     * Celebrate a win with particles
     * @param {number} amount - Win amount
     * @param {number} bet - Bet amount
     */
    celebrateWin(amount, bet) {
        const { width, height } = this.cameras.main;
        const intensity = Math.min(amount / bet, 20); // Scale particles by win multiplier
        
        // Emit particles from center
        this.winEmitter.setPosition(width / 2, height / 2 - 50);
        this.winEmitter.explode(Math.floor(10 + intensity * 3));
        
        // Screen flash
        const flash = this.add.rectangle(width / 2, height / 2, width, height, 0xfbbf24, 0.1);
        this.tweens.add({
            targets: flash,
            alpha: 0,
            duration: 400,
            onComplete: () => flash.destroy()
        });
    }
    
    /**
     * Show a message to the player
     * @param {string} message - Message to display
     * @param {number} color - Text color
     */
    showMessage(message, color = 0xffffff) {
        const { width, height } = this.cameras.main;
        
        const bg = this.add.graphics();
        bg.fillStyle(0x0a0a12, 0.9);
        bg.fillRoundedRect(width / 2 - 150, height / 2 - 30, 300, 60, 12);
        bg.lineStyle(2, color, 0.8);
        bg.strokeRoundedRect(width / 2 - 150, height / 2 - 30, 300, 60, 12);
        
        const colorStr = '#' + color.toString(16).padStart(6, '0');
        const text = this.add.text(width / 2, height / 2, message, {
            fontFamily: 'Orbitron',
            fontSize: '18px',
            fontStyle: 'bold',
            color: colorStr
        }).setOrigin(0.5);
        text.setShadow(0, 0, colorStr, 10, true, true);
        
        this.tweens.add({
            targets: [bg, text],
            alpha: 0,
            y: height / 2 - 50,
            duration: 2500,
            delay: 500,
            onComplete: () => {
                bg.destroy();
                text.destroy();
            }
        });
    }
    
    /**
     * Utility: Promise-based delay
     * @param {number} ms - Milliseconds to wait
     */
    delay(ms) {
        return new Promise(resolve => this.time.delayedCall(ms, resolve));
    }
    
    /**
     * Phaser update loop
     * @param {number} time - Total time
     * @param {number} delta - Delta time
     */
    update(time, delta) {
        // Update reel animations
        if (this.reelSet) {
            this.reelSet.update(time, delta);
        }
    }
}
