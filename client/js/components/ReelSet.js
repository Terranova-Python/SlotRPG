/**
 * Reel Set Component
 * 
 * Manages all 5 reels as a coordinated unit.
 * Handles spin timing, stopping sequence, and win display.
 * 
 * ARCHITECTURE NOTE:
 * This component orchestrates the visual spin.
 * It receives final positions from the server and
 * animates to those positions.
 */

import Reel from './Reel.js';

export default class ReelSet {
    /**
     * @param {Phaser.Scene} scene - The game scene
     * @param {number} x - Starting X position
     * @param {number} y - Starting Y position
     */
    constructor(scene, x, y) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        
        // Configuration
        this.reelCount = 5;
        this.rowCount = 3;
        this.symbolWidth = 120;
        this.symbolHeight = 100;
        this.reelGap = 8;
        
        // State
        this.reels = [];
        this.isSpinning = false;
        
        // Graphics
        this.panelGraphics = null;
        this.glowGraphics = null;
        
        // Create reels
        this.create();
    }
    
    /**
     * Create all reel components
     */
    create() {
        const panelWidth = (this.symbolWidth + this.reelGap) * this.reelCount - this.reelGap + 50;
        const panelHeight = this.symbolHeight * this.rowCount + 50;
        const panelX = this.x + panelWidth / 2 - 25;
        const panelY = this.y + panelHeight / 2 - 25;
        
        // Outer glow effect
        this.glowGraphics = this.scene.add.graphics();
        this.drawPanelGlow(panelX, panelY, panelWidth, panelHeight);
        
        // Main panel with gradient border
        this.panelGraphics = this.scene.add.graphics();
        this.drawMainPanel(panelX, panelY, panelWidth, panelHeight);
        
        // Create individual reels
        for (let i = 0; i < this.reelCount; i++) {
            // Center symbols within each column - offset by half symbol width/height
            const reelX = this.x + i * (this.symbolWidth + this.reelGap) + this.symbolWidth / 2;
            
            const reel = new Reel(this.scene, reelX, this.y + this.symbolHeight / 2, i, {
                symbolWidth: this.symbolWidth,
                symbolHeight: this.symbolHeight
            });
            
            this.reels.push(reel);
        }
        
        // Reel dividers - wooden/metal style
        for (let i = 1; i < this.reelCount; i++) {
            const dividerX = this.x + i * (this.symbolWidth + this.reelGap) - this.reelGap / 2;
            
            // Wood divider
            const divider = this.scene.add.graphics();
            divider.fillStyle(0x3d2817, 1);
            divider.fillRect(dividerX - 3, this.y, 6, this.symbolHeight * this.rowCount);
            
            // Metal trim
            divider.fillStyle(0x5c3d21, 1);
            divider.fillRect(dividerX - 1, this.y, 2, this.symbolHeight * this.rowCount);
            
            // Metal studs
            divider.fillStyle(0xcd853f, 1);
            divider.fillCircle(dividerX, this.y + 30, 4);
            divider.fillCircle(dividerX, this.y + this.symbolHeight * this.rowCount - 30, 4);
        }
        
        // Top and bottom decorative lines
        this.drawDecorativeLines(panelX, panelY, panelWidth, panelHeight);
    }
    
    /**
     * Draw the outer glow effect - torch/magical glow
     */
    drawPanelGlow(x, y, width, height) {
        this.glowGraphics.clear();
        
        // Warm magical glow - like torch light
        const glowColors = [
            { color: 0xff9329, alpha: 0.05, offset: 20 },
            { color: 0xffd700, alpha: 0.08, offset: 12 },
            { color: 0xffa500, alpha: 0.1, offset: 6 }
        ];
        
        glowColors.forEach(glow => {
            this.glowGraphics.fillStyle(glow.color, glow.alpha);
            this.glowGraphics.fillRect(
                x - width / 2 - glow.offset,
                y - height / 2 - glow.offset,
                width + glow.offset * 2,
                height + glow.offset * 2
            );
        });
    }
    
    /**
     * Draw the main panel background - RPG wooden frame style
     */
    drawMainPanel(x, y, width, height) {
        this.panelGraphics.clear();
        
        // Dark stone/wood background
        this.panelGraphics.fillStyle(0x1a1a2e, 0.95);
        this.panelGraphics.fillRect(x - width / 2, y - height / 2, width, height);
        
        // Wood frame border
        this.panelGraphics.lineStyle(6, 0x3d2817, 1);
        this.panelGraphics.strokeRect(x - width / 2, y - height / 2, width, height);
        
        // Gold trim
        this.panelGraphics.lineStyle(2, 0x8b5a2b, 1);
        this.panelGraphics.strokeRect(x - width / 2 + 4, y - height / 2 + 4, width - 8, height - 8);
        
        // Inner highlight
        this.panelGraphics.lineStyle(1, 0xcd853f, 0.4);
        this.panelGraphics.strokeRect(x - width / 2 + 8, y - height / 2 + 8, width - 16, height - 16);
        
        // Corner metal studs
        const corners = [
            { cx: x - width / 2 + 8, cy: y - height / 2 + 8 },
            { cx: x + width / 2 - 8, cy: y - height / 2 + 8 },
            { cx: x - width / 2 + 8, cy: y + height / 2 - 8 },
            { cx: x + width / 2 - 8, cy: y + height / 2 - 8 }
        ];
        
        corners.forEach(corner => {
            this.panelGraphics.fillStyle(0xcd853f, 1);
            this.panelGraphics.fillCircle(corner.cx, corner.cy, 6);
            this.panelGraphics.fillStyle(0xffd700, 0.6);
            this.panelGraphics.fillCircle(corner.cx - 1, corner.cy - 1, 3);
        });
    }
    
    /**
     * Draw decorative accent lines - RPG style
     */
    drawDecorativeLines(x, y, width, height) {
        const graphics = this.scene.add.graphics();
        
        // Top decorative banner bar
        graphics.fillStyle(0x3d2817, 1);
        graphics.fillRect(x - 80, y - height / 2 - 12, 160, 8);
        graphics.lineStyle(1, 0x8b5a2b, 0.8);
        graphics.strokeRect(x - 80, y - height / 2 - 12, 160, 8);
        
        // Bottom decorative bar
        graphics.fillStyle(0x3d2817, 1);
        graphics.fillRect(x - 80, y + height / 2 + 4, 160, 8);
        graphics.lineStyle(1, 0x8b5a2b, 0.8);
        graphics.strokeRect(x - 80, y + height / 2 + 4, 160, 8);
        
        // Metal rivets on bars
        [-70, -35, 0, 35, 70].forEach(offset => {
            graphics.fillStyle(0xcd853f, 1);
            graphics.fillCircle(x + offset, y - height / 2 - 8, 3);
            graphics.fillCircle(x + offset, y + height / 2 + 8, 3);
        });
    }
    
    /**
     * Set initial/current symbols on all reels
     * @param {string[][]} grid - 5x3 symbol grid
     */
    setSymbols(grid) {
        for (let i = 0; i < this.reelCount; i++) {
            this.reels[i].setSymbols(grid[i]);
        }
    }
    
    /**
     * Start all reels spinning
     * This is the visual-only part of the spin
     */
    startSpin() {
        if (this.isSpinning) return;
        
        this.isSpinning = true;
        
        // Pulse effect on panel
        this.scene.tweens.add({
            targets: this.glowGraphics,
            alpha: 0.5,
            duration: 200,
            yoyo: true,
            repeat: -1
        });
        
        // Start each reel with slight delay for cascading effect
        this.reels.forEach((reel, index) => {
            this.scene.time.delayedCall(index * 80, () => {
                reel.startSpin();
            });
        });
    }
    
    /**
     * Stop all reels on target symbols
     * @param {string[][]} targetGrid - Final grid from server
     * @returns {Promise} Resolves when all reels stopped
     */
    async stopSpin(targetGrid) {
        if (!this.isSpinning) return;
        
        // Stop glow animation
        this.scene.tweens.killTweensOf(this.glowGraphics);
        this.glowGraphics.setAlpha(1);
        
        // Stop each reel with staggered timing
        const stopPromises = this.reels.map((reel, index) => {
            const delay = index * 250; // 250ms between each reel
            return reel.stopSpin(targetGrid[index], delay);
        });
        
        // Wait for all reels to stop
        await Promise.all(stopPromises);
        
        this.isSpinning = false;
    }
    
    /**
     * Update all reels (called each frame)
     * @param {number} time - Total time
     * @param {number} delta - Delta time
     */
    update(time, delta) {
        if (!this.isSpinning) return;
        
        this.reels.forEach(reel => reel.update(delta));
    }
    
    /**
     * Highlight winning positions
     * @param {object[]} lineWins - Array of line win data
     */
    highlightWins(lineWins) {
        lineWins.forEach(win => {
            const positions = win.linePositions;
            const count = win.count;
            
            // Highlight winning symbols (left to right up to count)
            for (let i = 0; i < count; i++) {
                const row = positions[i];
                this.reels[i].highlightRow(row);
            }
        });
    }
    
    /**
     * Highlight scatter positions
     * @param {object[]} positions - Array of {reel, row}
     */
    highlightScatters(positions) {
        positions.forEach(pos => {
            this.reels[pos.reel].highlightRow(pos.row);
        });
    }
    
    /**
     * Get the center position of the reel set (for UI positioning)
     * @returns {{x: number, y: number}}
     */
    getCenter() {
        return {
            x: this.x + (this.symbolWidth * this.reelCount + this.reelGap * (this.reelCount - 1)) / 2,
            y: this.y + (this.symbolHeight * this.rowCount) / 2
        };
    }
    
    /**
     * Check if currently spinning
     * @returns {boolean}
     */
    getIsSpinning() {
        return this.isSpinning;
    }
}
