# Indigenous Business Directory

A comprehensive web application showcasing Indigenous-owned businesses across Canada. Built with React and Vite, featuring search, filtering, and mapping capabilities to help users discover and connect with Indigenous entrepreneurs.

## 🌟 Features

- **Business Directory**: Browse comprehensive listings of Indigenous-owned businesses
- **Advanced Search**: Search by business name, location, category, or services
- **Filter Options**: Filter by province, city, business category, and more
- **Interactive Map**: Visual location-based browsing with map integration
- **Featured Businesses**: Highlighted businesses with detailed profiles
- **Responsive Design**: Mobile-friendly interface with Tailwind CSS
- **CSV Data Integration**: Dynamic loading of business data from CSV files

## 🚀 Live Demo

Visit the live application: [https://bennhub.github.io/indigenousbusinessdirectory/](https://bennhub.github.io/indigenousbusinessdirectory/)

## 🛠️ Tech Stack

- **Frontend**: React 19
- **Build Tool**: Vite 7
- **Styling**: Tailwind CSS 4
- **Icons**: Lucide React
- **Data**: CSV file integration
- **Deployment**: GitHub Pages with gh-pages

## 📦 Installation

1. Clone the repository:
```bash
git clone https://github.com/bennhub/indigenousbusinessdirectory.git
cd indigenous-business-directory
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and visit `http://localhost:5173/indigenousbusinessdirectory/`

## 🏗️ Building and Deployment

### Build for Production
```bash
npm run build
```

### Deploy to GitHub Pages
```bash
npm run deploy
```

The deployment process automatically builds the project and publishes to GitHub Pages.

## 📁 Project Structure

```
src/
├── App.jsx          # Main application component
├── App.css          # Application styles
├── index.css        # Global styles
└── main.jsx         # Application entry point

public/
├── images/          # Business images and assets
├── indigenous-businesses.csv  # Business data
└── .nojekyll       # GitHub Pages configuration
```

## 📊 Data Management

Business data is stored in `public/indigenous-businesses.csv` and imported at build time for optimal performance. The CSV includes:

- Business name and description
- Contact information (phone, email, website)
- Location data (address, city, province)
- Business categories and services
- Owner information

## 🎨 Customization

The application uses Tailwind CSS for styling. Key customization points:

- Color scheme: Red theme reflecting Indigenous identity
- Layout: Responsive grid system for business cards
- Typography: Clean, accessible font choices
- Interactive elements: Hover effects and smooth transitions

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run deploy` - Deploy to GitHub Pages
- `npm run lint` - Run ESLint

### Key Components

- **Business Cards**: Individual business listings with contact info
- **Search Bar**: Real-time search functionality
- **Filter Panel**: Multi-criteria filtering system
- **Map Integration**: Location-based business discovery
- **Featured Carousel**: Highlighting selected businesses

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Indigenous business owners and entrepreneurs
- Community organizations supporting Indigenous business development
- Contributors and maintainers of this project

## 📞 Support

For questions or support, please [open an issue](https://github.com/bennhub/indigenousbusinessdirectory/issues) on GitHub.
