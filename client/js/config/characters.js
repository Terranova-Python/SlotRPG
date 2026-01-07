/**
 * Character Configuration
 * 
 * Defines available characters and their animation settings.
 * Characters appear on the right side of the reels and react to game events.
 */

export const CHARACTERS = [
    {
        id: 'warrior',
        name: 'Warrior',
        description: 'A brave knight seeking fortune',
        color: 0xe74c3c,  // Red - fallback color for placeholder
        frameWidth: 256,
        frameHeight: 256,
        // 36 total frames - adjust distribution per animation as needed
        animations: {
            idle: { frames: 36, frameRate: 12, loop: true },
            win: { frames: 36, frameRate: 12, loop: true },
            lose: { frames: 36, frameRate: 8, loop: false },
            spin: { frames: 36, frameRate: 16, loop: true }
        }
    },
    {
        id: 'mage',
        name: 'Wizard',
        description: 'A mystical spellcaster',
        color: 0x9b59b6,  // Purple
        frameWidth: 381,
        frameHeight: 344,
        totalFrames: 36,
        animations: {
            idle: { frames: 36, frameRate: 10, loop: true },
            win: { frames: 36, frameRate: 10, loop: true },
            lose: { frames: 36, frameRate: 10, loop: false },
            spin: { frames: 36, frameRate: 10, loop: true }
        }
    },
    {
        id: 'rogue',
        name: 'Rogue',
        description: 'A cunning treasure hunter',
        color: 0x2ecc71,  // Green
        frameWidth: 256,
        frameHeight: 256,
        animations: {
            idle: { frames: 36, frameRate: 12, loop: true },
            win: { frames: 36, frameRate: 12, loop: true },
            lose: { frames: 36, frameRate: 8, loop: false },
            spin: { frames: 36, frameRate: 16, loop: true }
        }
    }
];

export const DEFAULT_CHARACTER = 'mage';  // Wizard sprite!
