/**
 * Character Component
 * 
 * Displays an animated character on the right side of the game.
 * Reacts to game events (spin, win, lose) with different animations.
 * 
 * Supports both sprite sheet animations and placeholder animations
 * when sprite sheets aren't available.
 */

import { CHARACTERS, DEFAULT_CHARACTER } from '../config/characters.js';

export default class Character {
    /**
     * @param {Phaser.Scene} scene - The game scene
     * @param {number} x - X position
     * @param {number} y - Y position
     */
    constructor(scene, x, y) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        
        // Current character config
        this.characters = CHARACTERS;
        this.currentCharacter = null;
        this.currentState = 'idle';
        
        // Graphics elements
        this.container = null;
        this.sprite = null;
        this.placeholder = null;
        this.nameText = null;
        this.frameGraphics = null;
        
        // Animation state for placeholder
        this.animTime = 0;
        this.animFrame = 0;
        
        // Create the character display
        this.create();
        
        // Load saved character or use default
        const savedCharacter = localStorage.getItem('selectedCharacter') || DEFAULT_CHARACTER;
        this.selectCharacter(savedCharacter);
    }
    
    /**
     * Create the character display area
     */
    create() {
        this.container = this.scene.add.container(this.x, this.y);
        
        // Background frame - RPG portrait style
        this.frameGraphics = this.scene.add.graphics();
        this.drawFrame();
        this.container.add(this.frameGraphics);
        
        // Character name plate
        this.nameText = this.scene.add.text(0, 85, '', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '10px',
            color: '#ffd700',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5);
        this.container.add(this.nameText);
        
        // Placeholder container (used when no sprite sheet)
        this.placeholder = this.scene.add.container(0, 0);
        this.container.add(this.placeholder);
        
        // Selection arrows hint
        this.createSelectionHint();
    }
    
    /**
     * Draw the character portrait frame
     */
    drawFrame() {
        this.frameGraphics.clear();
        
        const w = 140;
        const h = 160;
        
        // Outer frame shadow
        this.frameGraphics.fillStyle(0x000000, 0.5);
        this.frameGraphics.fillRect(-w/2 + 4, -h/2 + 4, w, h);
        
        // Main frame background
        this.frameGraphics.fillStyle(0x1a1a2e, 0.95);
        this.frameGraphics.fillRect(-w/2, -h/2, w, h);
        
        // Wood border
        this.frameGraphics.lineStyle(6, 0x3d2817, 1);
        this.frameGraphics.strokeRect(-w/2, -h/2, w, h);
        
        // Gold inner border
        this.frameGraphics.lineStyle(2, 0x8b5a2b, 1);
        this.frameGraphics.strokeRect(-w/2 + 5, -h/2 + 5, w - 10, h - 10);
        
        // Corner decorations
        const corners = [
            { x: -w/2, y: -h/2 },
            { x: w/2, y: -h/2 },
            { x: -w/2, y: h/2 },
            { x: w/2, y: h/2 }
        ];
        
        corners.forEach(corner => {
            this.frameGraphics.fillStyle(0xcd853f, 1);
            this.frameGraphics.fillCircle(corner.x, corner.y, 8);
            this.frameGraphics.fillStyle(0xffd700, 0.6);
            this.frameGraphics.fillCircle(corner.x - 2, corner.y - 2, 4);
        });
        
        // Top banner for "HERO"
        this.frameGraphics.fillStyle(0x2d1f14, 1);
        this.frameGraphics.fillRect(-40, -h/2 - 5, 80, 18);
        this.frameGraphics.lineStyle(2, 0x8b5a2b, 1);
        this.frameGraphics.strokeRect(-40, -h/2 - 5, 80, 18);
    }
    
    /**
     * Create selection hint (arrows)
     */
    createSelectionHint() {
        // Left arrow
        const leftArrow = this.scene.add.text(-55, 0, '◀', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '16px',
            color: '#8b5a2b'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        
        leftArrow.on('pointerdown', () => this.previousCharacter());
        leftArrow.on('pointerover', () => leftArrow.setColor('#ffd700'));
        leftArrow.on('pointerout', () => leftArrow.setColor('#8b5a2b'));
        
        // Right arrow
        const rightArrow = this.scene.add.text(55, 0, '▶', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '16px',
            color: '#8b5a2b'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        
        rightArrow.on('pointerdown', () => this.nextCharacter());
        rightArrow.on('pointerover', () => rightArrow.setColor('#ffd700'));
        rightArrow.on('pointerout', () => rightArrow.setColor('#8b5a2b'));
        
        this.container.add(leftArrow);
        this.container.add(rightArrow);
        
        // "HERO" label
        const heroLabel = this.scene.add.text(0, -87, 'HERO', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '8px',
            color: '#ffd700',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);
        this.container.add(heroLabel);
    }
    
    /**
     * Select a character by ID
     * @param {string} characterId 
     */
    selectCharacter(characterId) {
        const character = this.characters.find(c => c.id === characterId);
        if (!character) {
            console.warn(`Character not found: ${characterId}`);
            return;
        }
        
        this.currentCharacter = character;
        this.nameText.setText(character.name);
        
        // Save selection
        localStorage.setItem('selectedCharacter', characterId);
        
        // Try to load sprite sheet, fall back to placeholder
        this.loadCharacterSprite();
    }
    
    /**
     * Load character sprite sheet or create placeholder
     */
    loadCharacterSprite() {
        const char = this.currentCharacter;
        // Single sprite sheet per character (e.g., char_mage)
        const spriteKey = `char_${char.id}`;
        
        // Check if sprite sheet exists
        if (this.scene.textures.exists(spriteKey)) {
            this.createSpriteAnimation();
        } else {
            this.createPlaceholderCharacter();
        }
    }
    
    /**
     * Create sprite-based animation
     */
    createSpriteAnimation() {
        const char = this.currentCharacter;
        const spriteKey = `char_${char.id}`;
        
        // If sprite already exists and playing, don't recreate
        if (this.sprite && this.sprite.texture.key === spriteKey) {
            return;
        }
        
        // Remove existing sprite
        if (this.sprite) {
            this.sprite.destroy();
            this.sprite = null;
        }
        
        this.placeholder.setVisible(false);
        
        // Create sprite
        this.sprite = this.scene.add.sprite(0, 0, spriteKey);
        this.sprite.setDisplaySize(140, 140);
        this.container.add(this.sprite);
        
        // Create animation using 36 frames
        const animKey = `${char.id}_idle_anim`;
        if (!this.scene.anims.exists(animKey)) {
            const totalFrames = char.totalFrames || 36;
            const animConfig = char.animations.idle;
            this.scene.anims.create({
                key: animKey,
                frames: this.scene.anims.generateFrameNumbers(spriteKey, {
                    start: 0,
                    end: totalFrames - 1
                }),
                frameRate: animConfig.frameRate,
                repeat: -1
            });
        }
        
        // Play the animation
        this.sprite.play(animKey);
    }
    
    /**
     * Create animated placeholder character (no sprite sheet)
     */
    createPlaceholderCharacter() {
        // Clear existing placeholder
        this.placeholder.removeAll(true);
        this.placeholder.setVisible(true);
        
        if (this.sprite) {
            this.sprite.destroy();
            this.sprite = null;
        }
        
        const char = this.currentCharacter;
        
        // Create simple animated character with shapes
        // Body
        const body = this.scene.add.graphics();
        body.fillStyle(char.color, 1);
        body.fillRoundedRect(-30, -20, 60, 70, 8);
        body.lineStyle(3, 0x000000, 1);
        body.strokeRoundedRect(-30, -20, 60, 70, 8);
        this.placeholder.add(body);
        
        // Head
        const head = this.scene.add.graphics();
        head.fillStyle(0xffd8b1, 1);  // Skin tone
        head.fillCircle(0, -45, 25);
        head.lineStyle(3, 0x000000, 1);
        head.strokeCircle(0, -45, 25);
        this.placeholder.add(head);
        
        // Eyes
        const leftEye = this.scene.add.graphics();
        leftEye.fillStyle(0x000000, 1);
        leftEye.fillCircle(-8, -48, 4);
        this.placeholder.add(leftEye);
        this.placeholder.leftEye = leftEye;
        
        const rightEye = this.scene.add.graphics();
        rightEye.fillStyle(0x000000, 1);
        rightEye.fillCircle(8, -48, 4);
        this.placeholder.add(rightEye);
        this.placeholder.rightEye = rightEye;
        
        // Character-specific features
        if (char.id === 'warrior') {
            // Helmet
            const helmet = this.scene.add.graphics();
            helmet.fillStyle(0x7f8c8d, 1);
            helmet.fillRect(-22, -72, 44, 15);
            helmet.fillTriangle(0, -82, -15, -67, 15, -67);
            helmet.lineStyle(2, 0x000000, 1);
            helmet.strokeRect(-22, -72, 44, 15);
            this.placeholder.add(helmet);
            
            // Sword
            const sword = this.scene.add.graphics();
            sword.fillStyle(0xbdc3c7, 1);
            sword.fillRect(35, -30, 8, 60);
            sword.fillStyle(0x8b4513, 1);
            sword.fillRect(32, 25, 14, 20);
            this.placeholder.add(sword);
            
        } else if (char.id === 'mage') {
            // Wizard hat
            const hat = this.scene.add.graphics();
            hat.fillStyle(0x9b59b6, 1);
            hat.fillTriangle(0, -90, -25, -55, 25, -55);
            hat.lineStyle(2, 0x000000, 1);
            hat.strokeTriangle(0, -90, -25, -55, 25, -55);
            // Star on hat
            hat.fillStyle(0xffd700, 1);
            hat.fillStar(0, -72, 5, 8, 4);
            this.placeholder.add(hat);
            
            // Staff
            const staff = this.scene.add.graphics();
            staff.fillStyle(0x8b4513, 1);
            staff.fillRect(38, -60, 6, 100);
            staff.fillStyle(0x3498db, 1);
            staff.fillCircle(41, -65, 12);
            staff.lineStyle(2, 0x000000, 1);
            staff.strokeCircle(41, -65, 12);
            this.placeholder.add(staff);
            
        } else if (char.id === 'rogue') {
            // Hood
            const hood = this.scene.add.graphics();
            hood.fillStyle(0x2c3e50, 1);
            hood.fillTriangle(0, -75, -28, -45, 28, -45);
            hood.lineStyle(2, 0x000000, 1);
            hood.strokeTriangle(0, -75, -28, -45, 28, -45);
            this.placeholder.add(hood);
            
            // Daggers
            const dagger1 = this.scene.add.graphics();
            dagger1.fillStyle(0xbdc3c7, 1);
            dagger1.fillTriangle(40, -20, 35, 10, 45, 10);
            this.placeholder.add(dagger1);
            
            const dagger2 = this.scene.add.graphics();
            dagger2.fillStyle(0xbdc3c7, 1);
            dagger2.fillTriangle(-40, -20, -35, 10, -45, 10);
            this.placeholder.add(dagger2);
        }
        
        // Mouth (changes with state)
        const mouth = this.scene.add.graphics();
        this.drawMouth(mouth, this.currentState);
        this.placeholder.add(mouth);
        this.placeholder.mouth = mouth;
        
        // Start idle animation
        this.startPlaceholderAnimation();
    }
    
    /**
     * Draw mouth based on state
     */
    drawMouth(graphics, state) {
        graphics.clear();
        graphics.lineStyle(3, 0x000000, 1);
        
        if (state === 'win') {
            // Big smile
            graphics.beginPath();
            graphics.arc(0, -38, 10, 0, Math.PI, false);
            graphics.strokePath();
        } else if (state === 'lose') {
            // Frown
            graphics.beginPath();
            graphics.arc(0, -32, 8, Math.PI, 0, false);
            graphics.strokePath();
        } else if (state === 'spin') {
            // Excited O
            graphics.fillStyle(0x000000, 1);
            graphics.fillCircle(0, -38, 6);
        } else {
            // Neutral smile
            graphics.beginPath();
            graphics.arc(0, -40, 6, 0, Math.PI, false);
            graphics.strokePath();
        }
    }
    
    /**
     * Start placeholder idle animation
     */
    startPlaceholderAnimation() {
        // Bobbing animation
        this.scene.tweens.add({
            targets: this.placeholder,
            y: -5,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }
    
    /**
     * Switch to next character
     */
    nextCharacter() {
        const currentIndex = this.characters.findIndex(c => c.id === this.currentCharacter.id);
        const nextIndex = (currentIndex + 1) % this.characters.length;
        this.selectCharacter(this.characters[nextIndex].id);
        
        // Play selection sound/effect
        this.playSelectionEffect();
    }
    
    /**
     * Switch to previous character
     */
    previousCharacter() {
        const currentIndex = this.characters.findIndex(c => c.id === this.currentCharacter.id);
        const prevIndex = (currentIndex - 1 + this.characters.length) % this.characters.length;
        this.selectCharacter(this.characters[prevIndex].id);
        
        this.playSelectionEffect();
    }
    
    /**
     * Play selection visual effect
     */
    playSelectionEffect() {
        this.scene.tweens.add({
            targets: this.container,
            scaleX: 1.1,
            scaleY: 1.1,
            duration: 100,
            yoyo: true,
            ease: 'Back.easeOut'
        });
    }
    
    /**
     * Set animation state
     * @param {string} state - 'idle', 'spin', 'win', 'lose'
     */
    setState(state) {
        if (this.currentState === state) return;
        this.currentState = state;
        
        if (this.sprite) {
            // Switch sprite animation
            this.createSpriteAnimation();
        } else if (this.placeholder.mouth) {
            // Update placeholder expression
            this.drawMouth(this.placeholder.mouth, state);
            
            // Play reaction animation
            if (state === 'win') {
                this.playWinAnimation();
            } else if (state === 'lose') {
                this.playLoseAnimation();
            } else if (state === 'spin') {
                this.playSpinAnimation();
            }
        }
    }
    
    /**
     * Win celebration animation
     */
    playWinAnimation() {
        // Jump animation
        this.scene.tweens.add({
            targets: this.placeholder,
            y: -30,
            duration: 200,
            yoyo: true,
            repeat: 2,
            ease: 'Bounce.easeOut'
        });
        
        // Excitement particles
        for (let i = 0; i < 5; i++) {
            const star = this.scene.add.text(
                this.x + Phaser.Math.Between(-40, 40),
                this.y + Phaser.Math.Between(-60, 20),
                '★',
                { fontSize: '16px', color: '#ffd700' }
            ).setOrigin(0.5);
            
            this.scene.tweens.add({
                targets: star,
                y: star.y - 50,
                alpha: 0,
                duration: 800,
                delay: i * 100,
                onComplete: () => star.destroy()
            });
        }
    }
    
    /**
     * Lose/sad animation
     */
    playLoseAnimation() {
        // Slump animation
        this.scene.tweens.add({
            targets: this.placeholder,
            y: 10,
            angle: -5,
            duration: 300,
            ease: 'Back.easeOut',
            onComplete: () => {
                // Return to normal after delay
                this.scene.time.delayedCall(1000, () => {
                    if (this.currentState === 'lose') {
                        this.setState('idle');
                    }
                });
            }
        });
    }
    
    /**
     * Spin anticipation animation
     */
    playSpinAnimation() {
        // Excited shake
        this.scene.tweens.add({
            targets: this.placeholder,
            x: 3,
            duration: 50,
            yoyo: true,
            repeat: -1
        });
    }
    
    /**
     * Reset to idle state
     */
    resetToIdle() {
        this.scene.tweens.killTweensOf(this.placeholder);
        this.placeholder.x = 0;
        this.placeholder.y = 0;
        this.placeholder.angle = 0;
        this.setState('idle');
        this.startPlaceholderAnimation();
    }
    
    /**
     * Get current character data
     */
    getCurrentCharacter() {
        return this.currentCharacter;
    }
}
