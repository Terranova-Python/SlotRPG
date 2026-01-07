/**
 * Single Reel Component
 * 
 * Handles visual representation and animation of one reel.
 * 
 * ARCHITECTURE NOTE:
 * This component ONLY handles rendering.
 * Final positions come from the server via GameScene.
 * The "spin" is purely visual - outcome is predetermined.
 * 
 * Supports both image-based and text-based symbols.
 * Images are loaded from /assets/symbols/ folder.
 */

export default class Reel {
    /**
     * @param {Phaser.Scene} scene - The game scene
     * @param {number} x - X position
     * @param {number} y - Y position 
     * @param {number} reelIndex - Which reel (0-4)
     * @param {object} config - Configuration object
     */
    constructor(scene, x, y, reelIndex, config) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.reelIndex = reelIndex;
        this.config = config;
        
        // Reel dimensions
        this.symbolWidth = config.symbolWidth || 120;
        this.symbolHeight = config.symbolHeight || 100;
        this.visibleRows = 3;
        
        // Animation state
        this.isSpinning = false;
        this.spinSpeed = 0;
        this.targetSymbols = null;
        
        // Symbol graphics - now supports both images and text
        this.symbolSlots = []; // Array of {text, image, bg} objects
        this.symbolBackgrounds = [];
        this.container = null;
        
        // Symbol to image key mapping
        this.symbolImageKeys = {
            'W': 'symbol_wild',
            'S': 'symbol_scatter',
            'A': 'symbol_ace',
            'K': 'symbol_king',
            'Q': 'symbol_queen',
            'J': 'symbol_jack',
            '10': 'symbol_ten'
        };
        
        // Colors for RPG theme (text fallback)
        this.symbolColors = {
            'W': { fill: '#ffd700', glow: '#ffd700', name: 'WILD' },    // Gold - legendary
            'S': { fill: '#ff6b9d', glow: '#ff6b9d', name: 'SCATTER' }, // Pink - magic
            'A': { fill: '#ff4444', glow: '#ff4444', name: 'ACE' },     // Red - fire
            'K': { fill: '#9966ff', glow: '#9966ff', name: 'KING' },    // Purple - royal
            'Q': { fill: '#44ddff', glow: '#44ddff', name: 'QUEEN' },   // Cyan - ice
            'J': { fill: '#44ff88', glow: '#44ff88', name: 'JACK' },    // Green - nature
            '10': { fill: '#8888ff', glow: '#8888ff', name: 'TEN' }     // Blue - common
        };
        
        // Create visual elements
        this.create();
    }
    
    /**
     * Check if an image texture exists
     */
    hasImage(symbol) {
        const key = this.symbolImageKeys[symbol];
        return key && this.scene.textures.exists(key);
    }
    
    /**
     * Create the reel container and initial symbols
     */
    create() {
        // Create container for this reel
        this.container = this.scene.add.container(this.x, this.y);
        
        // Create symbol backgrounds and text for visible area + buffer
        const totalSlots = this.visibleRows + 2; // Extra for smooth scrolling
        
        for (let i = 0; i < totalSlots; i++) {
            // Symbol background - RPG stone/parchment style
            const bg = this.scene.add.graphics();
            // Position symbols centered in their rows
            // Visible symbols (indices 1,2,3) should be at local y = 0, 100, 200
            const yPos = (i - 1) * this.symbolHeight;
            this.drawSymbolBackground(bg, 0, yPos, false);
            
            // Symbol text (fallback) - pixel RPG style
            const text = this.scene.add.text(
                0,
                yPos,
                '',
                {
                    fontFamily: '"Press Start 2P", monospace',
                    fontSize: '28px',
                    color: '#ffffff',
                    stroke: '#000000',
                    strokeThickness: 4
                }
            );
            text.setOrigin(0.5, 0.5);
            
            // Symbol image (preferred)
            const image = this.scene.add.image(0, yPos, '__DEFAULT');
            image.setOrigin(0.5, 0.5);
            image.setVisible(false);
            image.setDisplaySize(this.symbolWidth - 20, this.symbolHeight - 20);
            
            this.container.add(bg);
            this.container.add(image);
            this.container.add(text);
            
            this.symbolSlots.push({ text, image, bg });
            this.symbolBackgrounds.push(bg);
        }
        
        // Legacy compatibility
        this.symbolTexts = this.symbolSlots.map(slot => slot.text);
        
        // Create mask to hide overflow - shows 3 rows centered in the view
        // Visible symbols (indices 1,2,3) are at local y = 0, 100, 200
        // Each symbol spans from y - 50 to y + 50, so total visible is -50 to 250
        const maskShape = this.scene.make.graphics();
        maskShape.fillStyle(0xffffff);
        maskShape.fillRect(
            this.x - this.symbolWidth / 2,
            this.y - this.symbolHeight / 2,
            this.symbolWidth,
            this.symbolHeight * this.visibleRows
        );
        
        const mask = maskShape.createGeometryMask();
        this.container.setMask(mask);
    }
    
    /**
     * Draw symbol background - RPG stone/parchment style
     */
    drawSymbolBackground(graphics, x, y, isHighlighted = false, symbol = null) {
        graphics.clear();
        
        const w = this.symbolWidth - 8;
        const h = this.symbolHeight - 8;
        
        // Stone/parchment background
        graphics.fillStyle(0x2a2a3e, 0.9);
        graphics.fillRect(x - w/2, y - h/2, w, h);
        
        // Highlight effect (top-left)
        graphics.fillStyle(0x3a3a4e, 0.5);
        graphics.fillRect(x - w/2, y - h/2, w, 3);
        graphics.fillRect(x - w/2, y - h/2, 3, h);
        
        // Shadow effect (bottom-right)
        graphics.fillStyle(0x1a1a2e, 0.7);
        graphics.fillRect(x - w/2, y + h/2 - 3, w, 3);
        graphics.fillRect(x + w/2 - 3, y - h/2, 3, h);
        
        // Border
        const borderColor = isHighlighted ? 0xffd700 : 0x3d2817;
        graphics.lineStyle(2, borderColor, isHighlighted ? 1 : 0.8);
        graphics.strokeRect(x - w/2, y - h/2, w, h);
        
        // Gold highlight border for wins
        if (isHighlighted) {
            graphics.lineStyle(3, 0xffd700, 0.6);
            graphics.strokeRect(x - w/2 - 2, y - h/2 - 2, w + 4, h + 4);
            
            // Corner sparkles
            graphics.fillStyle(0xffd700, 0.8);
            graphics.fillCircle(x - w/2, y - h/2, 4);
            graphics.fillCircle(x + w/2, y - h/2, 4);
            graphics.fillCircle(x - w/2, y + h/2, 4);
            graphics.fillCircle(x + w/2, y + h/2, 4);
        }
    }
    
    /**
     * Set symbols to display (static)
     * @param {string[]} symbols - Array of symbol characters
     */
    setSymbols(symbols) {
        // Display in visible slots (indices 1, 2, 3 of our 5-slot buffer)
        for (let i = 0; i < this.visibleRows; i++) {
            const symbol = symbols[i] || '?';
            const slot = this.symbolSlots[i + 1];
            
            this.displaySymbol(slot, symbol);
            this.drawSymbolBackground(slot.bg, 0, i * this.symbolHeight, false, symbol);
        }
    }
    
    /**
     * Display a symbol in a slot (image or text)
     */
    displaySymbol(slot, symbol) {
        if (this.hasImage(symbol)) {
            // Use image
            const key = this.symbolImageKeys[symbol];
            slot.image.setTexture(key);
            slot.image.setDisplaySize(this.symbolWidth - 20, this.symbolHeight - 20);
            slot.image.setVisible(true);
            slot.text.setVisible(false);
        } else {
            // Fall back to text
            slot.image.setVisible(false);
            slot.text.setVisible(true);
            slot.text.setText(symbol);
            this.setSymbolStyle(slot.text, symbol);
        }
    }
    
    /**
     * Set style based on symbol type - RPG pixel style
     * @param {Phaser.GameObjects.Text} textObject 
     * @param {string} symbol 
     */
    setSymbolStyle(textObject, symbol) {
        const colorData = this.symbolColors[symbol] || { fill: '#ffffff', glow: '#ffffff' };
        
        textObject.setColor(colorData.fill);
        textObject.setStroke('#000000', 4);
        
        // Special styling for Wild and Scatter
        if (symbol === 'W') {
            textObject.setFontSize('18px');
            textObject.setText('★WILD★');
            textObject.setColor('#ffd700');
            textObject.setStroke('#8b4513', 4);
        } else if (symbol === 'S') {
            textObject.setFontSize('16px');
            textObject.setText('✦BONUS✦');
            textObject.setColor('#ff6b9d');
            textObject.setStroke('#4a0028', 4);
        } else {
            textObject.setFontSize('32px');
        }
    }
    
    /**
     * Start spinning animation
     * This is purely visual - the outcome is already determined
     */
    startSpin() {
        this.isSpinning = true;
        this.spinSpeed = 35; // Initial speed
        this.currentOffset = 0;
        
        // Random symbols during spin (visual only)
        this.spinSymbols = ['W', 'S', 'A', 'K', 'Q', 'J', '10'];
        
        // Add blur effect during spin
        this.symbolSlots.forEach(slot => {
            slot.text.setAlpha(0.8);
            slot.image.setAlpha(0.8);
        });
    }
    
    /**
     * Stop spinning and land on target symbols
     * @param {string[]} targetSymbols - Final symbols from server
     * @param {number} delay - Delay before stopping (for staggered stop)
     * @returns {Promise} Resolves when animation completes
     */
    stopSpin(targetSymbols, delay = 0) {
        return new Promise((resolve) => {
            this.scene.time.delayedCall(delay, () => {
                this.targetSymbols = targetSymbols;
                
                // Gradually slow down
                this.scene.tweens.add({
                    targets: this,
                    spinSpeed: 0,
                    duration: 400,
                    ease: 'Back.easeOut',
                    onComplete: () => {
                        this.isSpinning = false;
                        this.setSymbols(this.targetSymbols);
                        this.symbolSlots.forEach(slot => {
                            slot.text.setAlpha(1);
                            slot.image.setAlpha(1);
                        });
                        this.playLandEffect();
                        resolve();
                    }
                });
            });
        });
    }
    
    /**
     * Play reel land effect
     */
    playLandEffect() {
        // Bounce effect on landing
        this.scene.tweens.add({
            targets: this.container,
            y: this.y + 5,
            duration: 50,
            yoyo: true,
            ease: 'Sine.easeInOut'
        });
        
        // Flash effect on visible slots
        this.symbolSlots.forEach((slot, i) => {
            if (i >= 1 && i <= 3) {
                const target = slot.image.visible ? slot.image : slot.text;
                this.scene.tweens.add({
                    targets: target,
                    alpha: 0.5,
                    duration: 50,
                    yoyo: true
                });
            }
        });
    }
    
    /**
     * Update called each frame during spin
     * @param {number} delta - Time since last frame
     */
    update(delta) {
        if (!this.isSpinning) return;
        
        // Move symbols down
        this.currentOffset += this.spinSpeed * (delta / 16);
        
        // Cycle through random symbols during spin
        if (this.currentOffset >= this.symbolHeight) {
            this.currentOffset -= this.symbolHeight;
            this.cycleSymbols();
        }
        
        // Apply visual offset
        this.container.y = this.y + this.currentOffset;
    }
    
    /**
     * Cycle to new random symbols during spin
     */
    cycleSymbols() {
        for (let i = 0; i < this.symbolSlots.length; i++) {
            const randomSymbol = this.spinSymbols[
                Math.floor(Math.random() * this.spinSymbols.length)
            ];
            this.displaySymbol(this.symbolSlots[i], randomSymbol);
        }
    }
    
    /**
     * Highlight a specific row (for win display)
     * @param {number} row - Row to highlight (0-2)
     */
    highlightRow(row) {
        const slot = this.symbolSlots[row + 1];
        const bg = this.symbolBackgrounds[row + 1];
        
        // Animate the visible element (image or text)
        const target = slot.image.visible ? slot.image : slot.text;
        
        // Glow animation
        this.scene.tweens.add({
            targets: target,
            scaleX: 1.15,
            scaleY: 1.15,
            duration: 150,
            yoyo: true,
            repeat: 3,
            ease: 'Sine.easeInOut'
        });
        
        // Redraw background with highlight
        this.drawSymbolBackground(bg, 0, row * this.symbolHeight, true);
        
        // Reset after animation
        this.scene.time.delayedCall(1200, () => {
            this.drawSymbolBackground(bg, 0, row * this.symbolHeight, false);
        });
    }
    
    /**
     * Reset reel to default state
     */
    reset() {
        this.isSpinning = false;
        this.spinSpeed = 0;
        this.container.y = this.y;
    }
}
