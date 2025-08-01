# 🎮 Soul Knight Sprite Creator

A comprehensive 2D sprite animation creator inspired by Soul Knight, built with React, Konva, and modern web technologies.

## ✨ Features

### 🎨 Drawing Tools
- **Pixel Art Canvas**: Draw with precision using a grid-based canvas
- **Multiple Layers**: Separate layers for body, weapon, and effects
- **Color Palette**: Soul Knight-inspired color scheme with 24+ colors
- **Brush Sizes**: Adjustable brush size from 1-8 pixels
- **Onion Skin**: See previous/next frames while drawing

### 🎬 Animation System
- **Frame-by-Frame Animation**: Create smooth animations with multiple frames
- **Playback Controls**: Play, pause, and navigate through frames
- **FPS Control**: Adjust animation speed from 6-24 FPS
- **Loop Animation**: Seamless looping for game-ready animations

### 🎮 Preview Mode
- **Real-time Controls**: WASD movement, mouse aiming
- **Weapon System**: Rotating weapon that follows mouse cursor
- **Character Movement**: Smooth character movement with physics
- **Interactive Preview**: Test your character in a game-like environment

### 💾 Export Options
- **JSON Format**: Complete sprite data with metadata
- **Sprite Sheets**: PNG sprite sheets for game engines
- **Phaser.js**: Compatible with Phaser.js game framework
- **Unity 2D**: Ready for Unity 2D projects
- **Multiple Formats**: Export for different game engines

### ☁️ Cloud Integration
- **Supabase**: Database and authentication
- **Cloudinary**: Image hosting and optimization
- **Netlify**: Frontend deployment ready

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/character-sprite-creator.git
cd character-sprite-creator
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
Create a `.env.local` file in the root directory:
```env
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Cloudinary Configuration
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_API_KEY=your_api_key
VITE_CLOUDINARY_API_SECRET=your_api_secret
VITE_CLOUDINARY_UPLOAD_PRESET=soul-knight-sprites
```

4. **Start development server**
```bash
npm run dev
```

5. **Open your browser**
Navigate to `http://localhost:5173`

## 🛠️ Usage Guide

### Drawing Mode
1. **Select a Layer**: Choose between Body, Weapon, or Effects
2. **Pick a Color**: Use the color palette to select your color
3. **Adjust Brush Size**: Use the slider to set brush size
4. **Draw**: Click and drag on the canvas to draw
5. **Use Onion Skin**: Toggle onion skin to see adjacent frames

### Animation Mode
1. **Add Frames**: Click "Add Frame" to create new animation frames
2. **Navigate Frames**: Use the frame timeline to switch between frames
3. **Play Animation**: Click play to preview your animation
4. **Adjust FPS**: Use the FPS slider to control animation speed

### Preview Mode
1. **Switch to Preview**: Click "Preview Mode" in the header
2. **Move Character**: Use WASD keys to move
3. **Aim Weapon**: Move mouse to aim the weapon
4. **Test Controls**: Experience your character in action

### Export Options
1. **Choose Format**: Select export format (JSON, Sprite Sheet, Phaser, Unity)
2. **Configure Options**: Set columns, rows, and other export settings
3. **Export**: Click export to download your sprite

## 🏗️ Project Structure

```
character-sprite-creator/
├── src/
│   ├── components/
│   │   └── SpriteExporter.jsx      # Export functionality
│   ├── config/
│   │   ├── supabase.js             # Supabase configuration
│   │   └── cloudinary.js           # Cloudinary configuration
│   ├── App.jsx                     # Main application component
│   ├── App.css                     # Application styles
│   └── main.jsx                    # Application entry point
├── public/                         # Static assets
├── package.json                    # Dependencies and scripts
├── vite.config.js                  # Vite configuration
└── README.md                       # Project documentation
```

## 🎨 Customization

### Color Palette
Edit the `colorPalette` array in `src/App.jsx` to customize colors:
```javascript
const colorPalette = [
  '#ff6b6b', '#ff8e8e', '#ffb3b3', '#ffd8d8', // Reds
  '#4ecdc4', '#6ee7df', '#8ef0e9', '#b3f5f0', // Teals
  // Add your custom colors here
]
```

### Sprite Sizes
Modify the sprite size options in the settings panel:
```javascript
const spriteSizeOptions = [32, 64, 96, 128] // Custom sizes
```

### Animation Presets
Add predefined animation sequences:
```javascript
const animationPresets = {
  idle: { frames: [0, 1, 2, 3], loop: true },
  walk: { frames: [4, 5, 6, 7], loop: true },
  attack: { frames: [8, 9, 10, 11], loop: false }
}
```

## 🚀 Deployment

### Netlify Deployment
1. **Connect Repository**: Link your GitHub repository to Netlify
2. **Build Settings**:
   - Build command: `npm run build`
   - Publish directory: `dist`
3. **Environment Variables**: Add your environment variables in Netlify dashboard
4. **Deploy**: Netlify will automatically deploy your app

### Vercel Deployment
1. **Install Vercel CLI**: `npm i -g vercel`
2. **Deploy**: Run `vercel` in your project directory
3. **Configure**: Follow the prompts to set up your deployment

## 🔧 API Integration

### Supabase Setup
1. Create a new Supabase project
2. Set up the following tables:

```sql
-- Characters table
CREATE TABLE characters (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  sprite_data JSONB NOT NULL,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Animations table
CREATE TABLE animations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  character_id UUID REFERENCES characters(id),
  name TEXT NOT NULL,
  frames JSONB NOT NULL,
  settings JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Cloudinary Setup
1. Create a Cloudinary account
2. Set up upload presets for sprite optimization
3. Configure CORS settings for your domain

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Inspired by Soul Knight's pixel art style
- Built with React and Konva for smooth canvas interactions
- Uses modern web technologies for optimal performance
- Special thanks to the open-source community

## 📞 Support

If you have any questions or need help:
- Open an issue on GitHub
- Check the documentation
- Join our Discord community

---

**Happy Sprite Creating! 🎮✨**
