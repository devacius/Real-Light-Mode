# Real Light Mode

Move a pair of clear lenses across a sunlit landscape. Switch scenes, adjust the lens width and glare, or turn the overlay off.

## Playground

Run `npm ci` and `npm run dev` with Node 22.12+ and open the printed local URL. Use `npm run build` to type-check and produce the static playground in dist.

Tap or move over the scene. Tab to the landscape and use the arrow keys, Shift for larger steps and Home to center. Reduced motion keeps the lenses stationary until a deliberate tap, click or keyboard step. Range controls retain their own arrow keys.

## React component

```tsx
import RealLightOverlay from './RealLightMode'

export function RealLightManager() {
  const { theme } = useTheme()
  return theme === 'real-light' ? <RealLightOverlay /> : null
}
```

The default is a fixed overlay with pointer events disabled. Set `contained` for a relatively positioned, focusable preview. Keep controls and reading text outside the glare or above its stacking level. Set `size` in pixels per lens, `opacity` between 0 and 1 and `enabled` to hide or show it.

## Browser check

With a full Git checkout containing the original commit, install Python Playwright and run `python check.py /path/to/chromium` after the build. The check builds the baseline in a temporary folder. In one local Chromium run, 20 bursts of 50 pointer positions caused 61 mask attribute writes in the original implementation and 20 in the new one. The first baseline burst wrote four attributes, the remaining bursts wrote three each. The updated overlay wrote one transform per burst. This measures DOM mutations. Frame rate and paint cost depend on the device.
