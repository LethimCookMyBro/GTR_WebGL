# 🦎 GODZILLA — Nissan GT-R WebGL Experience

![Three.js](https://img.shields.io/badge/Three.js-0.182-black?logo=three.js)
![Vite](https://img.shields.io/badge/Vite-7.2-646CFF?logo=vite)
![GSAP](https://img.shields.io/badge/GSAP-3.14-88CE02)

An immersive 3D interactive showcase of the legendary Nissan GT-R, built with Three.js and WebGL.

## ✨ Features

- **3D Car Models** — High-quality models of Nissan GT-R R35 (2017 NISMO) and Skyline GT-R R34
- **Interactive Controls** — Rotate, zoom, and explore the car from any angle
- **Multiple Camera Views** — Exterior, Front, and Rear views with smooth transitions
- **Color Customization** — Change car body color with 10 color options
- **Dynamic Lighting** — Toggle headlights and taillights on/off
- **Smooth Animations** — Fluid camera movements with easing functions
- **Responsive Design** — Works on desktop and mobile devices

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/LethimCookMyBro/GTR_WebGL.git
cd GTR_WebGL

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
npm run preview
```

## 🛠️ Tech Stack

| Technology         | Purpose                   |
| ------------------ | ------------------------- |
| **Three.js**       | 3D rendering and WebGL    |
| **Vite**           | Build tool and dev server |
| **GSAP**           | Animations                |
| **PostProcessing** | Visual effects            |

## 📁 Project Structure

```
GTR_WebGL/
├── index.html           # Main HTML entry point
├── src/
│   ├── main.js         # Three.js scene setup and logic
│   └── styles/
│       └── godzilla.css # Styling
├── public/
│   ├── models/         # 3D car models (.glb)
│   └── hdri/           # Environment maps
├── vite.config.js      # Vite configuration
└── package.json
```

## 🎮 Controls

| Action            | Control                        |
| ----------------- | ------------------------------ |
| **Rotate**        | Drag (left/right mouse button) |
| **Zoom**          | Scroll wheel                   |
| **Change View**   | Click 🚗 button                |
| **Switch Car**    | Click 🔄 button                |
| **Change Color**  | Click color palette button     |
| **Toggle Lights** | Click 💡 button                |

## 🚗 Car Specifications

### Nissan GT-R R35 (2017 NISMO)

- **Engine:** VR38DETT Twin-Turbo V6
- **Power:** 600 HP
- **0-100 km/h:** 2.7 seconds
- **Top Speed:** 315 km/h

### Skyline GT-R R34 (2002 V-Spec II)

- **Engine:** RB26DETT Twin-Turbo I6
- **Power:** 280 HP
- **0-100 km/h:** 4.8 seconds
- **Top Speed:** 265 km/h

## 📄 License

This project is for educational and demonstration purposes.

---

Made with ❤️ and Three.js
