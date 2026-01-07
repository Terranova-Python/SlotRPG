/**
 * Boot Scene
 * 
 * First scene to load. Handles:
 * - Server connection check
 * - Initial configuration fetch
 * - Transition to Load scene
 * 
 * ARCHITECTURE NOTE:
 * Game cannot start without server connection.
 * This enforces the client-server model.
 */

import ServerAPI from '../services/ServerAPI.js';

export default class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }
    
    async create() {
        console.log('[BootScene] Starting...');
        
        // Check server connection
        const isConnected = await ServerAPI.checkConnection();
        
        if (!isConnected) {
            this.showConnectionError();
            return;
        }
        
        console.log('[BootScene] Server connected');
        
        try {
            // Fetch game configuration
            const config = await ServerAPI.getConfig();
            console.log('[BootScene] Config loaded:', config);
            
            // Store config in registry for other scenes
            this.registry.set('gameConfig', config);
            
            // Fetch initial player status
            const player = await ServerAPI.getPlayerStatus();
            console.log('[BootScene] Player status:', player);
            this.registry.set('playerData', player);
            
            // Hide loading indicator
            document.getElementById('loading').classList.add('hidden');
            
            // Move to main game scene
            this.scene.start('GameScene');
            
        } catch (error) {
            console.error('[BootScene] Error:', error);
            this.showConnectionError();
        }
    }
    
    showConnectionError() {
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('error-overlay').classList.add('visible');
    }
}
