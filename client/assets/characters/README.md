# Character Sprite Sheets

Place your character sprite sheets in this folder.

## Current Configuration

- **Frame Size**: 256x256 pixels per frame
- **Total Frames**: 36 frames per animation
- **Layout**: Horizontal strip OR grid (e.g., 6x6)

## Quick Start

Just drop a sprite sheet named `warrior_idle.png` (or `mage_idle.png`, `rogue_idle.png`) in this folder!

## File Structure

Option 1 - Simple (flat files):
```
characters/
├── warrior_idle.png    # 36 frames, 256x256 each
├── warrior_win.png
├── mage_idle.png
└── ...
```

Option 2 - Organized (subfolders):
```
characters/
├── warrior/
│   ├── idle.png      # Idle animation sprite sheet
│   ├── win.png       # Win/celebration animation
│   ├── lose.png      # Lose/sad animation
│   └── spin.png      # Anticipation during spin
├── mage/
│   └── ...
└── rogue/
    └── ...
```

## Sprite Sheet Specifications

### Format
- **File Type**: PNG with transparency
- **Frame Size**: 256x256 pixels per frame
- **Total Frames**: 36 frames
- **Layout**: Horizontal strip (9216 x 256) or Grid (6x6 = 1536x1536)

### Animation Settings
| Animation | Frames | Loop | Speed (fps) |
|-----------|--------|------|-------------|
| idle      | 36     | Yes  | 12          |
| win       | 36     | Yes  | 12          |
| lose      | 36     | No   | 8           |
| spin      | 36     | Yes  | 16          |

### Example Sprite Sheet Layouts

Horizontal strip:
```
┌────────┬────────┬────────┬─────┬────────┐
│ Frame1 │ Frame2 │ Frame3 │ ... │Frame36 │
└────────┴────────┴────────┴─────┴────────┘
   256px    256px    256px         256px
   Total width: 9216px
```

6x6 Grid:
```
┌────────┬────────┬────────┬────────┬────────┬────────┐
│ F1     │ F2     │ F3     │ F4     │ F5     │ F6     │
├────────┼────────┼────────┼────────┼────────┼────────┤
│ F7     │ F8     │ F9     │ F10    │ F11    │ F12    │
├────────┼────────┼────────┼────────┼────────┼────────┤
│ ...    │        │        │        │        │        │
└────────┴────────┴────────┴────────┴────────┴────────┘
   256px    256px   256px    256px   256px    256px
   Total: 1536 x 1536 px
```

### Tools
- **Aseprite** (paid, best for pixel art)
- **Piskel** (free, web-based)
- **GraphicsGale** (free)
- **Libresprite** (free, Aseprite fork)

### Tips
1. Keep character centered in each frame
2. Use consistent palette across all animations
3. Add 1-2px outline for visibility
4. Test at actual game size

## Character Configuration

Characters are defined in `js/config/characters.js`:

```javascript
{
    id: 'warrior',
    name: 'Warrior',
    frameWidth: 128,
    frameHeight: 128,
    animations: {
        idle: { frames: 4, frameRate: 8, loop: true },
        win: { frames: 8, frameRate: 12, loop: false },
        lose: { frames: 4, frameRate: 8, loop: false },
        spin: { frames: 4, frameRate: 10, loop: true }
    }
}
```

## Placeholder Characters

If no sprite sheets are provided, the game will display animated placeholder characters using simple shapes.
