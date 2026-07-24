# Inter-Root Labs (IRL) Web Application - Comprehensive Technical & Visual Overview

This document provides a complete breakdown of everything the **Inter-Root Labs (IRL)** web application currently does, its architectural design, state management system, visual effects, and interactive features.

---

## 🏛️ Executive Summary

The IRL web application is a high-performance, immersive 3D web experience designed to showcase **Inter-Root Labs'** brand identity ("Software development & creative direction"). It combines **React 19**, **Three.js / React Three Fiber**, **Tailwind CSS v4**, and **Framer Motion** to deliver a scroll-driven, interactive portal experience centered around a metallic 3D "Rune" artifact.

---

## 🎬 User Journey & Lifecycle Breakdown

```mermaid
graph TD
    A[1. Loading Screen] -->|2s Ease-out Progress| B[2. Landing View]
    B -->|Scroll Down 0-400vh| C[3. Rune Mask Zoom & Hero Parallax]
    C -->|Reach >99% Scroll| D[4. Fullscale / Interactive 3D Mode]
    D -->|Hover / Click Core| E[5. Explore Modal Appears]
    E -->|Select Sindrok / Skald| F[6. Portal Color Shift & Transition]
    F -->|1s Screen Blend Transition| G[7. Brand Navigation]
```

### 1. Preloader & Loading Screen (`LoadingScreen.tsx`)
- **Simulated Load Sequence**: On page mount, a 2-second animated counter progresses from `0%` to `100%` using a smooth cubic ease-out curve (`1 - (1 - t)³`).
- **Visual Effects**:
  - **Pulsing Core**: A central black dot continuously pulses in scale (`1.0` to `1.5`) and opacity via custom CSS keyframes (`loadingPulse`).
  - **Percentage Indicator**: A top-right tabular numeric readout (`tabular-nums`) displaying real-time percentage progress.
  - **Smooth Exit**: Upon reaching 100%, the loading screen executes an 800ms fade-out transition (`loading-exit`), allowing interaction with the main site.

---

### 2. Hero Section & Scroll-Driven Animation Engine (`App.tsx`)
- **Scroll Spacer**: A tall hidden scroll container (`400vh`) drives all canvas and text transitions smoothly based on window scroll position.
- **Interpolated Rendering Loop (Lerp)**:
  - Uses `requestAnimationFrame` with a linear interpolation factor (`0.06`) to ensure liquid-smooth 60fps scrolling, regardless of mouse wheel speeds.
- **Dynamic Visual Effects During Scroll**:
  1. **SVG Mask Zoom Expansion**:
     - The fixed 3D Canvas container has an SVG mask (`/masks/rune-mask.svg`) applied via CSS mask properties.
     - As the user scrolls down, `--mask-size` smoothly expands from `100vh` up to `2100vh`, giving the visual effect of zooming through a keyhole into the 3D universe.
  2. **Hero Tagline Fade & Parallax**:
     - The bottom-left tagline *"We offer premium software development & creative direction"* fades out over `1.5vh` scroll distance while translating upward (`translateY(-0.25 * scrollY)`).
  3. **Scroll Indicator Fade**:
     - The bottom-right *"Scroll Down"* text fades out over `0.8vh`.
  4. **Dynamic Header Inversion**:
     - When scroll progress exceeds 90%, the header text color automatically switches from `#000000` (black) to `#ffffff` (white) to match the dark background inside the 3D scene.

---

### 3. 3D Rune Scene & Geometry (`HeroCanvas.tsx`)
Rendered inside a fixed-position WebGL `@react-three/fiber` Canvas with custom studio lighting (ambient light, warm key light, cool rim light, point light):

- **3D Mesh Components**:
  - **Outer Gold TorusKnot**: High-metallic gold knot (`color: #d4a030`, `metalness: 0.95`, `roughness: 0.08`, emissive warmth).
  - **Concentric Silver Rings**: 3 outer rings (`torusGeometry`) with metallic silver finish, rotated along X, Y, and Z axes to form an orbital ring system.
  - **Inner Glowing Core**: A central sphere mesh with un-tonemapped high emissive intensity (`emissiveIntensity: 3`).

- **Interactive Hover & Click Mechanics**:
  - **Hover Glow**: When in the interactive state, hovering over the central core intensifies the core's white emissive light (`intensity: 6`) and changes the mouse cursor to `pointer`.
  - **Core Activation**: Clicking the glowing core updates the application state to `'activated'`, bringing up the Explore overlay.
  - **Orbit Controls**: Supports touch/drag rotation with smooth damping (`dampingFactor: 0.08`) and subtle auto-rotation when idle.

---

### 4. Explore Modal & Custom Star Buttons (`ExploreModal.tsx` + `star-button.tsx`)
- **Framer Motion Animations**:
  - Backdrop blur (`bg-black/80 backdrop-blur-md`) with spring physics entry (`stiffness: 300`, `damping: 25`).
- **Interactive Brand Selection Buttons (`StarButton`)**:
  - Features an animated SVG star-field pattern (`StarBackground`).
  - **Light-beam Border Effect**: A glowing light spot continuously orbits around the button border via CSS `offset-path` animation (`animate-star-btn`).
  - **Brand Variants**:
    - **Sindrok Button**: Cyan glow (`#00ffff`), targeting brand page `/sindrok`.
    - **Skald Button**: Neon Green glow (`#00ff00`), targeting brand page `/skald`.

---

### 5. Portal Transition Sequence (`HeroCanvas.tsx` -> `PortalOverlay`)
When a user selects either **Sindrok** or **Skald**:
1. **Rune Core Color Shift**: The 3D Rune core and metallic material instantly lerp towards the selected brand color (Cyan or Neon Green), boosting emissive intensity (`intensity: 5`).
2. **Screen Blend Overlay**: A full-screen portal overlay (`PortalOverlay`) with `mixBlendMode: 'screen'` fades in over `1.0s` with the brand accent color.
3. **Navigation**: Automatically navigates to `/[selectedBrand]` (`/sindrok` or `/skald`).

---

### 6. Header & Navigation (`Header.tsx`)
- **Fixed Top Header**: Displays the Inter-Root Labs logo (`/branding/rune-logo.png`) and brand title.
- **Desktop Navigation**: Menu items (`Work`, `About`, `Contact`).
- **Mobile Menu**: Responsive slide-over full-screen mobile menu with smooth fade transitions.

---

## ⚡ State Machine Architecture (`useRuneState.tsx`)

| State | Trigger | Active Effects & Behaviors |
| :--- | :--- | :--- |
| `landing` | Default state on load | 3D object scaled small (`0.4`), scroll-driven mask zoom enabled (`100vh` -> `2100vh`). |
| `fullscale` | `scrollProgress > 0.99` | Rune scales to full size (`1.5`), mask open. |
| `interact` | 500ms after `fullscale` | Enables core hover detection (`cursor: pointer`), core glow brightening, and clickability. |
| `activated` | Clicking 3D Core | Opens the Explore Modal, dims background core slightly (`intensity: 1.5`). |
| `selecting` | Modal active | User reviewing brand options (**Sindrok** / **Skald**). |
| `transitioning` | Clicking a Brand Button | Core changes color to Cyan/Green, `PortalOverlay` fades in, triggers redirect. |

---

## 🎨 Design Tokens & Visual Styling

- **Typography**: Inter (Google Fonts) with uppercase letter-spacing (`0.12em` labels, `-0.01em` hero display).
- **Color Palette**:
  - Light mode overlay background: `#ffffff`
  - WebGL Canvas background: `#000000`
  - Rune Gold accent: `#d4a030`
  - Sindrok Accent: `#00ffff` (Cyan)
  - Skald Accent: `#00ff00` (Neon Green)
- **Custom CSS Utilities (`index.css`)**:
  - `.rune-canvas-mask`: Masking using SVG mask image with CSS variables `--mask-size`.
  - Hidden native scrollbars across all browsers while retaining scroll functionality.

---

## 📂 Source Code Structure

```
src/
├── App.tsx                    # Main layout & scroll animation loop engine
├── main.tsx                   # React root & RuneStateProvider wrapper
├── index.css                  # Global styles, typography & mask rules
├── components/
│   ├── HeroCanvas.tsx         # 3D Three.js scene, lighting, materials & portal overlay
│   ├── ExploreModal.tsx       # Framer Motion interactive modal dialog
│   ├── Header.tsx             # Fixed header & responsive mobile navigation
│   ├── HeroOverlay.tsx        # Tagline text & scroll indicator overlays
│   ├── LoadingScreen.tsx      # Preloader progress screen with pulsing dot
│   └── ui/
│       └── star-button.tsx    # Custom animated glowing border button component
├── hooks/
│   └── useRuneState.tsx       # Global state machine context provider
└── lib/
    └── utils.ts               # Tailwind class merging helper (clsx + tailwind-merge)
```
