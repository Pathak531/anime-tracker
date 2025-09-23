# Anime & TV Series Tracker

A comprehensive web application for managing anime and TV series watchlists while engaging in discussions with other fans through community features.

## 🎯 Project Objectives

1. **Develop an intuitive web-based platform** for tracking anime and TV series progress
2. **Enable tracking of watched and pending episodes** with detailed progress management
3. **Provide an interactive and community-driven experience** through custom clubs
4. **Ensure a smooth and responsive user interface** with modern design principles
5. **Implement AI-powered recommendations** based on user preferences

## ✨ Core Features

### 📺 Watchlist Management
- **Menu Categories**: All, Watching, Completed, On Hold, Dropped, Plan to Watch
- **Progress Tracking**: Log watched episodes and track remaining episodes
- **Episode & Season Reminders**: Alerts for upcoming episodes or scheduled watch times

### 🏛️ Community Features
- **Custom Clubs & Discussion Boards**: Create/join groups to discuss shows
- **Spoiler Protection**: Choose to hide/reveal spoilers
- **Polls & Ratings**: Vote on episodes, characters, and storylines
- **User Reviews & Comments**: Leave reviews on specific shows

### 🎨 User Experience
- **Dark & Light Mode**: Custom themes for personalized experience
- **Tags & Filters**: Filter by genre, language, release year, etc.
- **Analytics Dashboard**: Graphs and insights on watch history and time spent
- **Watchlist Sharing**: Share lists with friends and community members

### 🔧 Technical Features
- **Streaming Integration**: Direct links to streaming platforms
- **Admin Panel**: Web-based control panel for managing discussions
- **Web Optimization**: Fast performance and cross-browser compatibility

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- MongoDB (for database)
- Redis (for caching)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd anime-tracker
   ```

2. **Install dependencies**
   ```bash
   npm run install:all
   ```

3. **Set up environment variables**
   ```bash
   # Copy environment files
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```

4. **Start development servers**
   ```bash
   npm run dev
   ```

## 📁 Project Structure

```
anime-tracker/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/        # Page components
│   │   ├── hooks/        # Custom React hooks
│   │   ├── store/        # State management (Zustand)
│   │   ├── utils/        # Utility functions
│   │   ├── types/        # TypeScript type definitions
│   │   └── assets/       # Static assets
│   └── public/           # Public assets
├── server/                # Backend Node.js/Express server
│   └── src/
│       ├── models/        # Database models
│       ├── routes/        # API routes
│       ├── controllers/   # Route controllers
│       ├── middleware/    # Custom middleware
│       ├── utils/         # Utility functions
│       └── config/        # Configuration files
└── package.json           # Root package.json with workspace config
```

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Zustand** for state management
- **React Query** for data fetching
- **React Router** for navigation

### Backend
- **Node.js** with Express
- **MongoDB** with Mongoose
- **JWT** for authentication
- **Socket.io** for real-time features
- **Redis** for caching
- **Multer** for file uploads
- **Cloudinary** for image management

## 📱 Available Scripts

- `npm run dev` - Start both frontend and backend in development mode
- `npm run dev:client` - Start only frontend development server
- `npm run dev:server` - Start only backend development server
- `npm run build` - Build frontend for production
- `npm run start` - Start production backend server

## 🔐 Environment Variables

### Backend (.env)

The backend server runs on this port.
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/anime-tracker
JWT_SECRET=your-jwt-secret
REDIS_URL=redis://localhost:6379
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, email support@animetracker.com or join our Discord server.

---

**Built with ❤️ by the Anime Tracker Team**
