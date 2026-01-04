# Recipe Finder AI

AI-powered recipe finder that generates delicious recipes based on ingredients you have. Features modern dark mode design with glassmorphism effects and nutritional information.

## 🚀 Features

- **AI-Powered Recipe Generation**: Uses Google's Gemini AI to create detailed recipes
- **Ingredient Input**: Enter ingredients manually or upload a photo
- **Nutritional Information**: Displays calories, fats, and carbs for each recipe
- **Health Score**: Visual utility score (A-G) for each recipe
- **Modern Design**: Dark mode with vibrant gradients and glassmorphism effects
- **Responsive**: Works on desktop, tablet, and mobile devices

## 📁 Project Structure

```
Recipe Finder AI Copy/
├── index.html              # Main HTML file
├── css/
│   └── styles.css         # All styles
├── js/
│   └── app.js             # Application logic
├── config/
│   ├── config.example.js  # Config template
│   └── config.js          # Your API key (gitignored)
├── .gitignore             # Git ignore rules
└── README.md              # This file
```

## 🔧 Setup Instructions

### 1. Get a Gemini API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key

### 2. Configure the Application

1. Navigate to the `config/` directory
2. Copy `config.example.js` to `config.js`:
   ```bash
   copy config\config.example.js config\config.js
   ```
3. Open `config/config.js` and replace `YOUR_API_KEY_HERE` with your actual API key:
   ```javascript
   const CONFIG = {
       GEMINI_API_KEY: 'your-actual-api-key-here',
       GEMINI_MODEL: 'gemini-1.5-flash',
       API_BASE_URL: 'https://generativelanguage.googleapis.com/v1beta/models'
   };
   ```

### 3. Run the Application

Simply open `index.html` in a modern web browser (Chrome, Firefox, Edge, or Safari).

## 🎨 Design Features

- **Dark Mode**: Beautiful dark purple/blue gradient background
- **Glassmorphism**: Semi-transparent cards with blur effects
- **Smooth Animations**: Fade-ins, hover effects, and transitions
- **Modern Typography**: Inter and Outfit fonts
- **Gradient Accents**: Vibrant blue-to-purple gradients throughout

## 🔒 Security

- **API Key Protection**: The `config/config.js` file containing your API key is excluded from version control via `.gitignore`
- **Template Provided**: `config.example.js` serves as a template for other users
- **Never Commit Secrets**: Always keep your API keys private

## 💡 Usage

1. **Enter Ingredients**: Type ingredients in the text area (e.g., "chicken, rice, tomatoes, onion")
2. **Or Upload Photo**: Click "Choose File" to upload a photo of your ingredients
3. **Generate Recipes**: Click the "✨ Find Recipes" button
4. **View Results**: Browse through 3 detailed recipes with:
   - Ingredient lists with measurements
   - Step-by-step cooking instructions
   - Nutritional information (calories, fats, carbs)
   - Health utility score (A-G rating)

## 🛠️ Technologies Used

- **HTML5**: Semantic markup
- **CSS3**: Modern styling with custom properties, gradients, and animations
- **JavaScript (ES6+)**: Async/await, Fetch API, DOM manipulation
- **Tailwind CSS**: Utility-first CSS framework (via CDN)
- **Google Gemini AI**: Advanced AI model for recipe generation

## 📝 License

© 2026 Recipe Finder AI. All rights reserved.

## 🤝 Contributing

This is a personal project, but feel free to fork and modify for your own use!

## ⚠️ Important Notes

- **API Costs**: The Gemini API may have usage limits or costs. Check Google's pricing
- **Internet Required**: This application requires an internet connection to access the Gemini API
- **Modern Browser**: Use a recent version of Chrome, Firefox, Edge, or Safari for best results

---

**Enjoy discovering new recipes! ✨**
