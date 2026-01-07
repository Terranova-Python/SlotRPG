/**
 * UI Component
 * 
 * Handles all UI elements: balance display, bet controls, spin button, win display.
 * RPG-themed pixel art style.
 * 
 * ARCHITECTURE NOTE:
 * UI only displays information from the server.
 * Balance, wins, and bets are all server-authoritative.
 */

export default class UI {
    /**
     * @param {Phaser.Scene} scene - The game scene
     * @param {object} config - Game configuration from server
     */
    constructor(scene, config) {
        this.scene = scene;
        this.config = config;
        
        // UI State
        this.balance = 0;
        this.lineBet = 1;
        this.totalBet = this.lineBet * config.LINE_COUNT;
        this.lastWin = 0;
        
        // UI Elements
        this.elements = {};
        
        // Callbacks
        this.onSpin = null;
        this.onBetChange = null;
        
        // Colors - RPG Fantasy theme
        this.colors = {
            primary: 0x8b5a2b,      // Wood brown
            secondary: 0x4a8c3f,    // Forest green
            accent: 0xcd853f,       // Peru/tan
            gold: 0xffd700,         // Gold
            success: 0x90ee90,      // Light green
            danger: 0xff6b6b,       // Soft red
            dark: 0x1a1a2e,
            darkAlt: 0x16213e,
            panel: 0x2d1f14,        // Dark wood
            text: 0xfff8dc,         // Cornsilk
            textMuted: 0xa0a0a0
        };
        
        // Create UI
        this.create();
    }
    
    /**
     * Create all UI elements
     */
    create() {
        const width = this.scene.cameras.main.width;
        const height = this.scene.cameras.main.height;
        
        // === TOP BAR ===
        this.createTopBar(width);
        
        // === BOTTOM BAR ===
        this.createBottomBar(width, height);
        
        // === WIN DISPLAY (center) ===
        this.createWinDisplay(width, height);
    }
    
    /**
     * Create top information bar - RPG scroll style
     */
    createTopBar(width) {
        // Scroll/parchment background
        const topBarGraphics = this.scene.add.graphics();
        
        // Dark panel background
        topBarGraphics.fillStyle(0x2d1f14, 0.95);
        topBarGraphics.fillRect(30, 80, width - 60, 45);
        
        // Wood border
        topBarGraphics.lineStyle(3, 0x5c3d21, 1);
        topBarGraphics.strokeRect(30, 80, width - 60, 45);
        
        // Inner highlight
        topBarGraphics.lineStyle(1, 0x8b5a2b, 0.5);
        topBarGraphics.strokeRect(33, 83, width - 66, 39);
        
        // Decorative corners
        this.drawCornerDecoration(topBarGraphics, 30, 80);
        this.drawCornerDecoration(topBarGraphics, width - 30, 80);
        this.drawCornerDecoration(topBarGraphics, 30, 125);
        this.drawCornerDecoration(topBarGraphics, width - 30, 125);
        
        // Balance section - Gold coins
        this.createInfoPanel(70, 88, '💰 GOLD', '0', 'balance', this.colors.gold);
        
        // Total Bet section  
        this.createInfoPanel(250, 88, '🎲 WAGER', '10', 'totalBet', this.colors.accent);
        
        // Lines section
        this.createInfoPanel(450, 88, '⚔ LINES', this.config.LINE_COUNT.toString(), 'lines', this.colors.secondary);
    }
    
    /**
     * Draw corner decoration
     */
    drawCornerDecoration(graphics, x, y) {
        graphics.fillStyle(0xcd853f, 1);
        graphics.fillCircle(x, y, 6);
        graphics.fillStyle(0xffd700, 0.6);
        graphics.fillCircle(x - 1, y - 1, 3);
    }
    
    /**
     * Create an info panel with label and value - RPG style
     */
    createInfoPanel(x, y, label, value, key, color) {
        // Label
        this.scene.add.text(x, y, label, {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '8px',
            color: '#a0a0a0'
        });
        
        // Value with pixel shadow
        const colorStr = '#' + color.toString(16).padStart(6, '0');
        const valueText = this.scene.add.text(x, y + 14, value, {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '14px',
            color: colorStr,
            stroke: '#000000',
            strokeThickness: 2
        });
        
        if (key) {
            this.elements[key + 'Text'] = valueText;
        }
        
        return valueText;
    }
    
    /**
     * Create bottom control bar - Tavern counter style
     */
    createBottomBar(width, height) {
        // Wood panel background
        const bottomBarGraphics = this.scene.add.graphics();
        
        // Main panel
        bottomBarGraphics.fillStyle(0x2d1f14, 0.95);
        bottomBarGraphics.fillRect(30, height - 95, width - 60, 80);
        
        // Wood grain lines
        bottomBarGraphics.lineStyle(1, 0x3d2817, 0.3);
        for (let i = 0; i < 10; i++) {
            bottomBarGraphics.beginPath();
            bottomBarGraphics.moveTo(30, height - 95 + i * 8);
            bottomBarGraphics.lineTo(width - 30, height - 95 + i * 8);
            bottomBarGraphics.strokePath();
        }
        
        // Border
        bottomBarGraphics.lineStyle(4, 0x5c3d21, 1);
        bottomBarGraphics.strokeRect(30, height - 95, width - 60, 80);
        
        // Inner border
        bottomBarGraphics.lineStyle(2, 0x8b5a2b, 0.6);
        bottomBarGraphics.strokeRect(34, height - 91, width - 68, 72);
        
        // Metal studs/rivets
        const studPositions = [45, width - 45];
        studPositions.forEach(sx => {
            [height - 85, height - 25].forEach(sy => {
                bottomBarGraphics.fillStyle(0x4a4a4a, 1);
                bottomBarGraphics.fillCircle(sx, sy, 5);
                bottomBarGraphics.fillStyle(0x6a6a6a, 1);
                bottomBarGraphics.fillCircle(sx - 1, sy - 1, 2);
            });
        });
        
        // === BET CONTROLS ===
        // Bet Down button
        this.elements.betDownBtn = this.createRPGButton(
            90, height - 52, 45, 45, '◀', () => this.changeBet(-1), this.colors.secondary
        );
        
        // Bet display
        this.scene.add.text(160, height - 75, 'BET', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '8px',
            color: '#a0a0a0'
        }).setOrigin(0.5);
        
        this.elements.lineBetText = this.scene.add.text(160, height - 50, '1', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '20px',
            color: '#ffd700',
            stroke: '#8b4513',
            strokeThickness: 3
        }).setOrigin(0.5);
        
        // Bet Up button
        this.elements.betUpBtn = this.createRPGButton(
            230, height - 52, 45, 45, '▶', () => this.changeBet(1), this.colors.secondary
        );
        
        // === SPIN BUTTON ===
        this.elements.spinBtn = this.createSpinButton(width / 2, height - 52);
        
        // === LAST WIN DISPLAY ===
        this.scene.add.text(width - 130, height - 75, 'LOOT', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '8px',
            color: '#a0a0a0'
        }).setOrigin(0.5);
        
        this.elements.lastWinText = this.scene.add.text(width - 130, height - 48, '0', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '20px',
            color: '#ffd700',
            stroke: '#8b4513',
            strokeThickness: 3
        }).setOrigin(0.5);
    }
    
    /**
     * Create an RPG-styled button
     */
    createRPGButton(x, y, width, height, label, callback, color = 0x4a8c3f) {
        const button = this.scene.add.container(x, y);
        
        // Button shadow
        const shadow = this.scene.add.graphics();
        shadow.fillStyle(0x000000, 0.5);
        shadow.fillRect(-width/2 + 3, -height/2 + 3, width, height);
        
        // Button background
        const bg = this.scene.add.graphics();
        bg.fillStyle(0x2d5a27, 1);
        bg.fillRect(-width/2, -height/2, width, height);
        
        // Button highlight (top/left)
        bg.fillStyle(0x4a8c3f, 1);
        bg.fillRect(-width/2, -height/2, width, 3);
        bg.fillRect(-width/2, -height/2, 3, height);
        
        // Button shadow (bottom/right)
        bg.fillStyle(0x1a3517, 1);
        bg.fillRect(-width/2, height/2 - 3, width, 3);
        bg.fillRect(width/2 - 3, -height/2, 3, height);
        
        // Border
        bg.lineStyle(2, 0x3d7a37, 1);
        bg.strokeRect(-width/2, -height/2, width, height);
        
        // Button text
        const text = this.scene.add.text(0, 0, label, {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '16px',
            color: '#98fb98',
            stroke: '#1a3517',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        button.add(shadow);
        button.add(bg);
        button.add(text);
        
        // Hit area
        const hitArea = this.scene.add.rectangle(0, 0, width, height, 0x000000, 0);
        hitArea.setInteractive({ useHandCursor: true });
        button.add(hitArea);
        
        // Interactions
        hitArea.on('pointerdown', () => {
            this.scene.tweens.add({
                targets: button,
                scaleX: 0.95,
                scaleY: 0.95,
                duration: 50,
                yoyo: true
            });
            callback();
        });
        
        hitArea.on('pointerover', () => {
            bg.clear();
            bg.fillStyle(0x3d7a37, 1);
            bg.fillRect(-width/2, -height/2, width, height);
            bg.fillStyle(0x4a8c3f, 1);
            bg.fillRect(-width/2, -height/2, width, 3);
            bg.fillRect(-width/2, -height/2, 3, height);
            bg.fillStyle(0x1a3517, 1);
            bg.fillRect(-width/2, height/2 - 3, width, 3);
            bg.fillRect(width/2 - 3, -height/2, 3, height);
            bg.lineStyle(2, 0x3d7a37, 1);
            bg.strokeRect(-width/2, -height/2, width, height);
        });
        
        hitArea.on('pointerout', () => {
            bg.clear();
            bg.fillStyle(0x2d5a27, 1);
            bg.fillRect(-width/2, -height/2, width, height);
            bg.fillStyle(0x4a8c3f, 1);
            bg.fillRect(-width/2, -height/2, width, 3);
            bg.fillRect(-width/2, -height/2, 3, height);
            bg.fillStyle(0x1a3517, 1);
            bg.fillRect(-width/2, height/2 - 3, width, 3);
            bg.fillRect(width/2 - 3, -height/2, 3, height);
            bg.lineStyle(2, 0x3d7a37, 1);
            bg.strokeRect(-width/2, -height/2, width, height);
        });
        
        button.shadow = shadow;
        button.bg = bg;
        button.text = text;
        button.hitArea = hitArea;
        
        return button;
    }
    
    /**
     * Create the spin button - RPG treasure chest style
     */
    createSpinButton(x, y) {
        const button = this.scene.add.container(x, y);
        const btnWidth = 120;
        const btnHeight = 60;
        
        // Button shadow
        const shadow = this.scene.add.graphics();
        shadow.fillStyle(0x000000, 0.5);
        shadow.fillRect(-btnWidth/2 + 4, -btnHeight/2 + 4, btnWidth, btnHeight);
        
        // Main button - gold/treasure style
        const bg = this.scene.add.graphics();
        bg.fillStyle(0x8b4513, 1);
        bg.fillRect(-btnWidth/2, -btnHeight/2, btnWidth, btnHeight);
        
        // Gold trim
        bg.fillStyle(0xdaa520, 1);
        bg.fillRect(-btnWidth/2, -btnHeight/2, btnWidth, 4);
        bg.fillRect(-btnWidth/2, -btnHeight/2, 4, btnHeight);
        
        // Dark edge
        bg.fillStyle(0x5c3317, 1);
        bg.fillRect(-btnWidth/2, btnHeight/2 - 4, btnWidth, 4);
        bg.fillRect(btnWidth/2 - 4, -btnHeight/2, 4, btnHeight);
        
        // Border
        bg.lineStyle(3, 0xffd700, 1);
        bg.strokeRect(-btnWidth/2, -btnHeight/2, btnWidth, btnHeight);
        
        // Inner border
        bg.lineStyle(1, 0xcd853f, 0.6);
        bg.strokeRect(-btnWidth/2 + 4, -btnHeight/2 + 4, btnWidth - 8, btnHeight - 8);
        
        // Button text
        const text = this.scene.add.text(0, 0, '⚔ SPIN', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '14px',
            color: '#ffd700',
            stroke: '#5c3317',
            strokeThickness: 3
        }).setOrigin(0.5);
        
        button.add(shadow);
        button.add(bg);
        button.add(text);
        
        // Hit area
        const hitArea = this.scene.add.rectangle(0, 0, btnWidth, btnHeight, 0x000000, 0);
        hitArea.setInteractive({ useHandCursor: true });
        button.add(hitArea);
        
        hitArea.on('pointerdown', () => {
            if (this.onSpin && !this.isDisabled) {
                button.y += 2;
                this.scene.time.delayedCall(100, () => {
                    button.y -= 2;
                });
                this.onSpin();
            }
        });
        
        hitArea.on('pointerover', () => {
            if (!this.isDisabled) {
                bg.clear();
                bg.fillStyle(0xa0522d, 1);
                bg.fillRect(-btnWidth/2, -btnHeight/2, btnWidth, btnHeight);
                bg.fillStyle(0xffd700, 1);
                bg.fillRect(-btnWidth/2, -btnHeight/2, btnWidth, 4);
                bg.fillRect(-btnWidth/2, -btnHeight/2, 4, btnHeight);
                bg.fillStyle(0x5c3317, 1);
                bg.fillRect(-btnWidth/2, btnHeight/2 - 4, btnWidth, 4);
                bg.fillRect(btnWidth/2 - 4, -btnHeight/2, 4, btnHeight);
                bg.lineStyle(3, 0xffd700, 1);
                bg.strokeRect(-btnWidth/2, -btnHeight/2, btnWidth, btnHeight);
                bg.lineStyle(1, 0xcd853f, 0.6);
                bg.strokeRect(-btnWidth/2 + 4, -btnHeight/2 + 4, btnWidth - 8, btnHeight - 8);
            }
        });
        
        hitArea.on('pointerout', () => {
            bg.clear();
            bg.fillStyle(0x8b4513, 1);
            bg.fillRect(-btnWidth/2, -btnHeight/2, btnWidth, btnHeight);
            bg.fillStyle(0xdaa520, 1);
            bg.fillRect(-btnWidth/2, -btnHeight/2, btnWidth, 4);
            bg.fillRect(-btnWidth/2, -btnHeight/2, 4, btnHeight);
            bg.fillStyle(0x5c3317, 1);
            bg.fillRect(-btnWidth/2, btnHeight/2 - 4, btnWidth, 4);
            bg.fillRect(btnWidth/2 - 4, -btnHeight/2, 4, btnHeight);
            bg.lineStyle(3, 0xffd700, 1);
            bg.strokeRect(-btnWidth/2, -btnHeight/2, btnWidth, btnHeight);
            bg.lineStyle(1, 0xcd853f, 0.6);
            bg.strokeRect(-btnWidth/2 + 4, -btnHeight/2 + 4, btnWidth - 8, btnHeight - 8);
        });
        
        button.shadow = shadow;
        button.bg = bg;
        button.text = text;
        button.hitArea = hitArea;
        
        return button;
    }
    
    /**
     * Create center win display - RPG treasure style
     */
    createWinDisplay(width, height) {
        this.elements.bigWinContainer = this.scene.add.container(width / 2, height / 2 - 20);
        this.elements.bigWinContainer.setVisible(false);
        this.elements.bigWinContainer.setDepth(100);
        
        // Dark overlay
        const overlay = this.scene.add.rectangle(0, 0, width, height, 0x000000, 0.8);
        
        // Treasure box background
        const bg = this.scene.add.graphics();
        bg.fillStyle(0x2d1f14, 1);
        bg.fillRect(-180, -70, 360, 140);
        
        // Gold border
        bg.lineStyle(4, 0xffd700, 1);
        bg.strokeRect(-180, -70, 360, 140);
        
        // Inner border
        bg.lineStyle(2, 0xcd853f, 0.6);
        bg.strokeRect(-174, -64, 348, 128);
        
        // Corner decorations
        [-180, 180].forEach(cx => {
            [-70, 70].forEach(cy => {
                bg.fillStyle(0xffd700, 1);
                bg.fillCircle(cx, cy, 8);
                bg.fillStyle(0xffec8b, 1);
                bg.fillCircle(cx - 2, cy - 2, 3);
            });
        });
        
        // "TREASURE!" text
        const bigWinText = this.scene.add.text(0, -30, '✦ TREASURE! ✦', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '18px',
            color: '#ffd700',
            stroke: '#8b4513',
            strokeThickness: 4
        }).setOrigin(0.5);
        
        // Amount text
        const amountText = this.scene.add.text(0, 20, '0', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '28px',
            color: '#ffd700',
            stroke: '#5c3317',
            strokeThickness: 4
        }).setOrigin(0.5);
        
        // Gold coin decoration
        const coinText = this.scene.add.text(0, 50, '💰', {
            fontSize: '24px'
        }).setOrigin(0.5);
        
        this.elements.bigWinContainer.add(overlay);
        this.elements.bigWinContainer.add(bg);
        this.elements.bigWinContainer.add(bigWinText);
        this.elements.bigWinContainer.add(amountText);
        this.elements.bigWinContainer.add(coinText);
        this.elements.bigWinAmount = amountText;
        this.elements.bigWinText = bigWinText;
    }
    
    /**
     * Change bet amount
     * @param {number} direction - +1 or -1
     */
    changeBet(direction) {
        const betLevels = [1, 2, 5, 10, 20, 50, 100];
        const currentIndex = betLevels.indexOf(this.lineBet);
        const newIndex = Math.max(0, Math.min(betLevels.length - 1, currentIndex + direction));
        
        this.lineBet = betLevels[newIndex];
        this.totalBet = this.lineBet * this.config.LINE_COUNT;
        
        this.elements.lineBetText.setText(this.lineBet.toString());
        this.elements.totalBetText.setText(this.totalBet.toString());
        
        // Flash animation
        this.scene.tweens.add({
            targets: [this.elements.lineBetText, this.elements.totalBetText],
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 100,
            yoyo: true
        });
        
        if (this.onBetChange) {
            this.onBetChange(this.lineBet, this.totalBet);
        }
    }
    
    /**
     * Update balance display
     * @param {number} balance - New balance
     */
    setBalance(balance) {
        this.balance = balance;
        this.elements.balanceText.setText(balance.toLocaleString());
    }
    
    /**
     * Update win display
     * @param {number} win - Win amount
     */
    setWin(win) {
        this.lastWin = win;
        this.elements.lastWinText.setText(win.toLocaleString());
        
        // Animate win text
        if (win > 0) {
            this.scene.tweens.add({
                targets: this.elements.lastWinText,
                scaleX: 1.4,
                scaleY: 1.4,
                duration: 150,
                yoyo: true,
                ease: 'Back.easeOut'
            });
            
            // Color flash
            this.elements.lastWinText.setColor('#ffffff');
            this.scene.time.delayedCall(200, () => {
                this.elements.lastWinText.setColor('#fbbf24');
            });
        }
    }
    
    /**
     * Show big win overlay
     * @param {number} amount - Win amount
     */
    showBigWin(amount) {
        this.elements.bigWinAmount.setText(amount.toLocaleString());
        this.elements.bigWinContainer.setVisible(true);
        this.elements.bigWinContainer.setAlpha(0);
        this.elements.bigWinContainer.setScale(0.5);
        
        // Entry animation
        this.scene.tweens.add({
            targets: this.elements.bigWinContainer,
            alpha: 1,
            scaleX: 1,
            scaleY: 1,
            duration: 400,
            ease: 'Back.easeOut'
        });
        
        // Pulsing glow
        this.scene.tweens.add({
            targets: this.elements.bigWinGlow,
            alpha: 0.8,
            scaleX: 1.1,
            scaleY: 1.1,
            duration: 300,
            yoyo: true,
            repeat: 5
        });
        
        // Auto hide after 2.5 seconds
        this.scene.time.delayedCall(2500, () => {
            this.hideBigWin();
        });
    }
    
    /**
     * Hide big win overlay
     */
    hideBigWin() {
        this.scene.tweens.add({
            targets: this.elements.bigWinContainer,
            alpha: 0,
            scaleY: 0.8,
            duration: 300,
            onComplete: () => {
                this.elements.bigWinContainer.setVisible(false);
            }
        });
    }
    
    /**
     * Disable spin button during spin
     */
    disableSpin() {
        this.isDisabled = true;
        const btnWidth = 120;
        const btnHeight = 60;
        
        this.elements.spinBtn.bg.clear();
        this.elements.spinBtn.bg.fillStyle(0x3d2817, 1);
        this.elements.spinBtn.bg.fillRect(-btnWidth/2, -btnHeight/2, btnWidth, btnHeight);
        this.elements.spinBtn.bg.fillStyle(0x5c3d21, 1);
        this.elements.spinBtn.bg.fillRect(-btnWidth/2, -btnHeight/2, btnWidth, 4);
        this.elements.spinBtn.bg.fillRect(-btnWidth/2, -btnHeight/2, 4, btnHeight);
        this.elements.spinBtn.bg.fillStyle(0x2a1a0f, 1);
        this.elements.spinBtn.bg.fillRect(-btnWidth/2, btnHeight/2 - 4, btnWidth, 4);
        this.elements.spinBtn.bg.fillRect(btnWidth/2 - 4, -btnHeight/2, 4, btnHeight);
        this.elements.spinBtn.bg.lineStyle(3, 0x5c3d21, 1);
        this.elements.spinBtn.bg.strokeRect(-btnWidth/2, -btnHeight/2, btnWidth, btnHeight);
        this.elements.spinBtn.text.setColor('#5c3d21');
    }
    
    /**
     * Enable spin button
     */
    enableSpin() {
        this.isDisabled = false;
        const btnWidth = 120;
        const btnHeight = 60;
        
        this.elements.spinBtn.bg.clear();
        this.elements.spinBtn.bg.fillStyle(0x8b4513, 1);
        this.elements.spinBtn.bg.fillRect(-btnWidth/2, -btnHeight/2, btnWidth, btnHeight);
        this.elements.spinBtn.bg.fillStyle(0xdaa520, 1);
        this.elements.spinBtn.bg.fillRect(-btnWidth/2, -btnHeight/2, btnWidth, 4);
        this.elements.spinBtn.bg.fillRect(-btnWidth/2, -btnHeight/2, 4, btnHeight);
        this.elements.spinBtn.bg.fillStyle(0x5c3317, 1);
        this.elements.spinBtn.bg.fillRect(-btnWidth/2, btnHeight/2 - 4, btnWidth, 4);
        this.elements.spinBtn.bg.fillRect(btnWidth/2 - 4, -btnHeight/2, 4, btnHeight);
        this.elements.spinBtn.bg.lineStyle(3, 0xffd700, 1);
        this.elements.spinBtn.bg.strokeRect(-btnWidth/2, -btnHeight/2, btnWidth, btnHeight);
        this.elements.spinBtn.bg.lineStyle(1, 0xcd853f, 0.6);
        this.elements.spinBtn.bg.strokeRect(-btnWidth/2 + 4, -btnHeight/2 + 4, btnWidth - 8, btnHeight - 8);
        this.elements.spinBtn.text.setColor('#ffd700');
    }
    
    /**
     * Get current line bet
     * @returns {number}
     */
    getLineBet() {
        return this.lineBet;
    }
    
    /**
     * Get current total bet
     * @returns {number}
     */
    getTotalBet() {
        return this.totalBet;
    }
}
