# Skyscraper Assembly Animation

## Goal
Make the existing rotating 3D blueprint visibly construct a skyscraper from the foundation upward, floor by floor.

## Changes
- Replace the current few large masses with a more recognizable tiered high-rise made from stacked floor modules.
- Animate the foundation first, then raise and reveal each floor in sequence from bottom to top.
- Keep the slow architectural rotation and pointer response while construction plays.
- Add a brief completed hold, then loop the construction sequence smoothly.
- Respect reduced-motion settings by showing the completed tower without the assembly loop.

## Technical details
- Drive all motion inside the existing React Three Fiber frame loop using clamped delta time.
- Animate module position, scale, opacity, and edge intensity without React re-renders per frame.
- Reuse geometries/materials where practical and remain within the existing mobile rendering budget.
- Verify the full sequence in the browser on desktop and mobile, including console and runtime checks.
