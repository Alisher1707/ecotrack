# EcoTrack - Environmental Impact Tracker

A comprehensive platform for tracking carbon footprint, completing eco-challenges, and building sustainable habits.

## 🌟 Features

- **Carbon Footprint Calculator**: Track emissions from transport, food, and energy consumption
- **Eco Missions**: Complete personalized environmental challenges
- **Gamification**: Points, levels, achievements, and streak tracking
- **Social Features**: Community interactions and leaderboards
- **Educational Content**: Articles and resources for sustainability
- **Admin Dashboard**: Content and user management

## 🏗️ Architecture

- **Frontend**: Next.js 15 + React 19 + TypeScript
- **Backend**: Node.js + Express + MongoDB
- **UI Library**: Radix UI + Tailwind CSS
- **Authentication**: JWT with secure sessions
- **Database**: MongoDB with Mongoose ODM
- **Deployment**: Docker + Docker Compose

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm/pnpm
- MongoDB (local or cloud)
- Docker and Docker Compose (for containerized deployment)

### Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ecotrack
   ```

2. **Install dependencies**
   ```bash
   # Frontend
   npm install
   
   # Backend
   cd server
   npm install
   ```

3. **Environment Configuration**
   ```bash
   # Copy environment files
   cp server/.env.example server/.env
   cp .env.example .env.local
   
   # Update with your configuration
   ```

4. **Start development servers**
   ```bash
   # Terminal 1 - Backend
   cd server
   npm run dev
   
   # Terminal 2 - Frontend
   npm run dev
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - Health Check: http://localhost:5000/api/health

### Production Deployment

#### Using Docker Compose (Recommended)

1. **Configure environment variables**
   ```bash
   cp .env.example .env.production
   # Update .env.production with production values
   ```

2. **Build and start services**
   ```bash
   docker-compose up -d
   ```

3. **Check service health**
   ```bash
   docker-compose ps
   docker-compose logs -f
   ```

#### Manual Deployment

1. **Build frontend**
   ```bash
   npm run build
   npm start
   ```

2. **Start backend**
   ```bash
   cd server
   NODE_ENV=production npm start
   ```

## 📁 Project Structure

```
ecotrack/
├── app/                    # Next.js app directory
│   ├── calculator/         # Carbon calculator pages
│   ├── community/          # Social features
│   ├── missions/           # Eco challenges
│   └── ...
├── components/             # React components
│   ├── ui/                 # Base UI components
│   ├── calculator/         # Calculator components
│   ├── auth/               # Authentication
│   └── ...
├── server/                 # Backend API
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── middleware/         # Express middleware
│   ├── utils/              # Utility functions
│   └── ...
├── types/                  # TypeScript definitions
├── lib/                    # Shared utilities
└── public/                 # Static assets
```

## 🔧 Development

### Code Quality

```bash
# Linting
npm run lint
npm run lint:fix

# Type checking
npm run type-check

# Formatting
npm run format
npm run format:check
```

### Testing

```bash
# Frontend tests
npm test

# Backend tests
cd server
npm test
npm run test:coverage
```

### Database

The application uses MongoDB with the following collections:
- `users` - User profiles and authentication
- `carbonfootprints` - Carbon calculation records
- `missions` - Environmental challenges
- `articles` - Educational content
- `posts` - Social media posts

## 🔐 Security Features

- **Authentication**: JWT tokens with secure headers
- **Authorization**: Role-based access control
- **Input Validation**: Joi schemas and express-validator
- **Rate Limiting**: API endpoint protection
- **Security Headers**: Helmet.js configuration
- **Data Sanitization**: XSS and NoSQL injection prevention
- **CORS**: Configurable cross-origin policies

## 🌍 Environment Variables

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Backend (server/.env)
```env
# Database
MONGODB_URI=mongodb://localhost:27017/ecotrack_dev

# Security
JWT_SECRET=your_secure_secret_key
BCRYPT_ROUNDS=12

# Server
PORT=5000
NODE_ENV=development

# CORS
CORS_ORIGIN=http://localhost:3000
```

## 📊 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Carbon Footprint Endpoints
- `POST /api/carbon/calculate` - Calculate emissions
- `GET /api/carbon/history` - Get calculation history
- `GET /api/carbon/stats` - Get statistics
- `GET /api/carbon/trends` - Get trend data

### Mission Endpoints
- `GET /api/missions` - List missions
- `POST /api/missions/:id/start` - Start mission
- `PUT /api/missions/:id/progress` - Update progress
- `GET /api/missions/user/my-missions` - User missions

## 🚀 Deployment

### Docker Production
```bash
# Build images
docker-compose -f docker-compose.yml build

# Start services
docker-compose -f docker-compose.yml up -d

# Scale services
docker-compose -f docker-compose.yml up -d --scale backend=3
```

### Health Checks
- Application: `/api/health`
- Liveness: `/api/health/live`
- Readiness: `/api/health/ready`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the troubleshooting guide

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [Radix UI](https://www.radix-ui.com/) - UI components
- [Tailwind CSS](https://tailwindcss.com/) - CSS framework
- [MongoDB](https://www.mongodb.com/) - Database
- [Express.js](https://expressjs.com/) - Backend framework