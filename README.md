# Liquid Glass — iOS Tahoe Design Showcase

A beautiful, interactive demo of Apple's **Liquid Glass** design language from iOS 26 / macOS Tahoe — featuring transparent surfaces, adaptive blur, specular highlights, and fluid depth.

![Liquid Glass Preview](https://img.shields.io/badge/Design-iOS%2026%20Tahoe-blue?style=for-the-badge)

## Features

- **Liquid Glass components** — frosted panels, widgets, control center modules, toggles, sliders, and dock
- **Design tokens** — semantic tint levels, blur radii, and locked top-left lighting
- **Dark & light modes** — toggle with the sun/moon button in the nav bar
- **Appearance styles** — Default, Tinted, and Clear icon variants
- **Accessibility** — respects `prefers-reduced-motion` and `prefers-reduced-transparency`
- **Zero dependencies** — pure HTML, CSS, and vanilla JavaScript

## Quick Start

Open `index.html` in any modern browser:

```bash
# Option 1: open directly
open index.html

# Option 2: serve locally
python3 -m http.server 8080
# Then visit http://localhost:8080
```

## Design System

### Tint Levels

| Token | Usage |
|-------|-------|
| `--glass-tint-subtle` | Backgrounds, inactive controls |
| `--glass-tint-moderate` | Cards, dock, nav bar |
| `--glass-tint-strong` | Elevated panels, widgets |
| `--glass-tint-intense` | Selected segmented control |

### Blur Radii

| Token | Role |
|-------|------|
| `--glass-blur-xs` (8px) | Small buttons, toggles |
| `--glass-blur-sm` (16px) | App icons, search bar |
| `--glass-blur-md` (24px) | Default glass surfaces |
| `--glass-blur-lg` (40px) | Widgets, nav bar |
| `--glass-blur-xl` (64px) | Dock |

### Component Classes

```html
<div class="glass">Default glass panel</div>
<div class="glass glass--strong">Elevated panel</div>
<div class="glass glass--subtle">Subtle background</div>
<div class="glass glass--clear">Nearly transparent</div>
```

## File Structure

```
├── index.html          # Main showcase page
├── css/
│   ├── tokens.css      # Design tokens & theme variables
│   ├── glass.css       # Glass component primitives
│   └── layout.css      # Page layout & ambient background
└── js/
    └── app.js          # Theme toggle, controls, parallax
```

## Browser Support

Requires a browser with `backdrop-filter` support (Safari 9+, Chrome 76+, Firefox 103+, Edge 79+).

## License

MIT
