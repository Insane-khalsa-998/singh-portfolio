# Portfolio V2.0 🚀

A modern, responsive portfolio website showcasing cybersecurity and development projects.

## ✨ Features

- **Modern Design**: Clean, professional layout with dark theme
- **Responsive**: Works perfectly on all devices (mobile, tablet, desktop)
- **Interactive**: Smooth animations, hover effects, and scroll animations
- **Performance Optimized**: Fast loading with image preloading and lazy loading
- **Cybersecurity Theme**: Matrix background, modern animations, and professional styling
- **Contact Form**: Functional contact form with validation
- **Mobile Navigation**: Hamburger menu for mobile devices
- **Theme Toggle**: Dark/light mode support (ready for implementation)

## 🛠️ Technologies Used

- **HTML5**: Semantic markup with modern standards
- **CSS3**: Custom properties, Grid, Flexbox, animations
- **Vanilla JavaScript**: No frameworks, pure performance
- **Font Awesome**: Icons and visual elements
- **Google Fonts**: JetBrains Mono & Inter fonts

## 📁 Project Structure

```
portfolio-v2/
├── index.html          # Main HTML file
├── styles.css          # All styling and responsive design
├── script.js           # Interactive functionality
├── package.json        # Project configuration
├── README.md           # This file
└── [assets]           # Images and media files
    ├── me.png
    ├── socbootcamp.webp
    ├── advanced-recon-tool1.png
    ├── Scamsniffer.png
    └── projectplaceholder.png
```

## 🚀 Getting Started

### Option 1: Local Development
```bash
# Navigate to the project directory
cd portfolio-v2

# Start the development server
npm run dev
# or
python -m http.server 8000

# Open in browser
# http://localhost:8000
```

### Option 2: Live Server (VS Code Extension)
1. Install "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

### Option 3: Direct File Access
Simply open `index.html` in your web browser directly.

## 🌐 Netlify Deployment

### One-Click Deploy
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/Insane-khalsa-998/singh)

### Manual Deployment Steps

1. **Connect to GitHub**
   - Create a new repository on GitHub named `singh`
   - Push this code to the repository

2. **Deploy to Netlify**
   - Go to [Netlify Dashboard](https://app.netlify.com/)
   - Click "Add new site" → "Import an existing project"
   - Connect your GitHub and select the `singh` repository
   - Netlify will auto-detect the settings from `netlify.toml`

3. **Site Configuration**
   - **Base directory**: `.` (root)
   - **Build command**: `echo 'Static site - no build required'`
   - **Publish directory**: `.` (root)
   - **Node version**: 18

4. **Custom Domain (Optional)**
   - Go to Site settings → Domain management
   - Add your custom domain or use the provided netlify subdomain

### Environment Variables (Optional)
If you need to add environment variables in Netlify:
- Go to Site settings → Environment variables
- Add any variables needed for future features

## 📁 Project Structure

```
portfolio-v2/
├── index.html          # Main HTML file
├── styles.css          # All styling and responsive design
├── script.js           # Interactive functionality
├── netlify.toml        # Netlify deployment configuration
├── .gitignore         # Git ignore rules
├── package.json        # Project configuration
├── README.md           # This file
└── [assets]           # Images and media files
    ├── me.png
    ├── socbootcamp.webp
    ├── advanced-recon-tool1.png
    ├── Scamsniffer.png
    └── projectplaceholder.png
```

## 📱 Features Overview

### Navigation
- Fixed navbar with smooth scrolling
- Mobile-responsive hamburger menu
- Active section highlighting

### Hero Section
- Animated typing effect
- Floating avatar with CSS animations
- Matrix-style background animation
- Social media links

### About Section
- Personal information and bio
- Animated statistics counter
- Professional SOC bootcamp showcase

### Skills Section
- Categorized skill display
- Interactive hover effects
- Responsive grid layout

### Projects Section
- Project cards with hover effects
- GitHub repository links
- Technology tags for each project

### Contact Section
- Contact information display
- Functional contact form with validation
- Professional layout

### Footer
- Social media links
- Copyright information
- Consistent branding

## 🎨 Customization

### Colors
Edit CSS custom properties in `styles.css`:
```css
:root {
    --primary-color: #3b82f6;    /* Blue */
    --secondary-color: #10b981;  /* Green */
    --accent-color: #f59e0b;     /* Orange */
    /* ... more colors */
}
```

### Content
- Update personal information in `index.html`
- Add new projects in the projects section
- Modify skills in the skills section
- Update contact information

### Images
- Replace images in the root directory
- Update image paths in HTML if needed
- Optimize images for web (recommended: 1920x1080 max)

## 📊 Performance Features

- **Image Preloading**: Critical images loaded immediately
- **Lazy Loading**: Images load only when needed
- **CSS Animations**: Hardware-accelerated transforms
- **Responsive Images**: Proper sizing for different devices
- **Minified Code**: Optimized for production

## 🔧 Development

### Adding New Sections
1. Add HTML structure in `index.html`
2. Add corresponding styles in `styles.css`
3. Add JavaScript functionality in `script.js`

### Modifying Animations
- Edit CSS keyframes in `styles.css`
- Modify JavaScript animation triggers in `script.js`

### Mobile Responsiveness
- Test on different screen sizes
- Update media queries in `styles.css`
- Ensure touch-friendly interactions

## 🌟 Key Improvements from V1.0

- **Modern Design**: Updated UI/UX with better typography
- **Better Performance**: Optimized loading and animations
- **Enhanced Interactivity**: More engaging user experience
- **Mobile-First**: Improved mobile responsiveness
- **Accessibility**: Better semantic HTML and ARIA support
- **Maintainability**: Cleaner, more organized code

## 📈 Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - feel free to use this project as a template for your own portfolio.

## 📞 Contact

**Manpreet Singh**
- GitHub: [@Insane-khalsa-998](https://github.com/Insane-khalsa-998)
- Email: singhmanpreet@cyberservices.com
- LinkedIn: [Manpreet Singh](https://www.linkedin.com/in/manpreet-singh-263548221)
- TryHackMe: [TryHackMe Profile](https://tryhackme.com/p/5587085)

---

⭐ **Star this repository if you find it helpful!**
