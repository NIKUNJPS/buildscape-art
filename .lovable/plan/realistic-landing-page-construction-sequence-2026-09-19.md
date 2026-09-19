# Realistic Landing-Page Construction Sequence

## Goal
Turn the landing-page tower into a more believable active construction site while preserving Aureon’s premium architectural character and existing page content.

## Changes
- Rework the tower materials into distinct construction stages: warm concrete slabs and cores, dark structural steel, reflective smoke glass, and caramel safety lighting.
- Animate the build in a clear sequence: foundation and core, columns and floor slabs, facade glazing, then the crown.
- Add site activity around the tower with a moving tower crane, suspended load, rising dust, work lights, and subtle illuminated window variation.
- Improve depth with stronger natural key lighting, contact shadows, reflective highlights, and restrained atmospheric haze.
- Add a small construction-stage indicator within the landing composition so the active phase is visually understandable.
- Keep the animation looping smoothly, pointer-responsive, performant on mobile, and fully static for reduced-motion visitors.

## Technical details
- Keep all 3D animation frame-rate independent inside the existing React Three Fiber frame loop.
- Reuse shared geometries/materials and a small particle pool to stay within the mobile rendering budget.
- Preserve the current espresso, mocha, caramel, latte, and cream visual system while introducing realistic material contrast.
- Verify early, mid-build, and completed states in desktop and mobile browser views, including runtime and console checks.
