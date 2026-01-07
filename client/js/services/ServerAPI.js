/**
 * Server API Service
 * 
 * ARCHITECTURE NOTE: 
 * This is the ONLY module that communicates with the server.
 * All other client code must go through this service.
 * 
 * The client NEVER:
 * - Generates random numbers for game outcomes
 * - Calculates wins
 * - Determines final reel positions
 * 
 * The server ALWAYS:
 * - Determines spin outcomes
 * - Calculates all wins
 * - Returns final state for rendering
 */

const API_BASE = 'http://localhost:3000/api';

/**
 * Default player ID for demo
 * In production, this would come from authentication
 */
let currentPlayerId = 'demo-player-' + Date.now();

/**
 * HTTP request wrapper with error handling
 * 
 * @param {string} endpoint - API endpoint
 * @param {object} options - Fetch options
 * @returns {Promise<object>} Response data
 */
async function request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json'
        }
    };
    
    const finalOptions = { ...defaultOptions, ...options };
    
    try {
        const response = await fetch(url, finalOptions);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Server error');
        }
        
        return data;
        
    } catch (error) {
        console.error(`[API ERROR] ${endpoint}:`, error);
        throw error;
    }
}

/**
 * Server API Interface
 */
const ServerAPI = {
    /**
     * Check if server is available
     * @returns {Promise<boolean>}
     */
    async checkConnection() {
        try {
            const response = await fetch(`${API_BASE.replace('/api', '')}/health`);
            return response.ok;
        } catch {
            return false;
        }
    },
    
    /**
     * Get game configuration from server
     * @returns {Promise<object>} Game config
     */
    async getConfig() {
        const data = await request('/config');
        return data.config;
    },
    
    /**
     * Execute a spin on the server
     * THIS IS WHERE THE RNG HAPPENS - ON THE SERVER
     * 
     * @param {number} lineBet - Bet per line
     * @returns {Promise<object>} Spin result from server
     */
    async spin(lineBet) {
        const data = await request('/spin', {
            method: 'POST',
            body: JSON.stringify({
                playerId: currentPlayerId,
                lineBet
            })
        });
        
        if (!data.success) {
            throw new Error(data.error || 'Spin failed');
        }
        
        return data;
    },
    
    /**
     * Get player status
     * @returns {Promise<object>} Player data
     */
    async getPlayerStatus() {
        const data = await request(`/player/${currentPlayerId}`);
        return data.player;
    },
    
    /**
     * Reset player balance (demo only)
     * @returns {Promise<object>} New player data
     */
    async resetPlayer() {
        const data = await request(`/player/${currentPlayerId}/reset`, {
            method: 'POST'
        });
        return data.player;
    },
    
    /**
     * Add demo funds
     * @param {number} amount - Amount to add
     * @returns {Promise<number>} New balance
     */
    async deposit(amount) {
        const data = await request(`/player/${currentPlayerId}/deposit`, {
            method: 'POST',
            body: JSON.stringify({ amount })
        });
        return data.balance;
    },
    
    /**
     * Set player ID (for multi-player support)
     * @param {string} playerId - New player ID
     */
    setPlayerId(playerId) {
        currentPlayerId = playerId;
    },
    
    /**
     * Get current player ID
     * @returns {string}
     */
    getPlayerId() {
        return currentPlayerId;
    }
};

export default ServerAPI;
