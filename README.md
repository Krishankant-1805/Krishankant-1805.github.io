# GRINDSET Fitness Tracker Backend

A comprehensive Node.js backend API for the GRINDSET fitness tracking application. Built with Express.js, MongoDB, and JWT authentication.

## Features

- **User Authentication**: Secure registration and login with JWT tokens
- **Workout Management**: Create and manage workout schedules, log completed workouts
- **Nutrition Tracking**: Log meals, track macros, search food database
- **Progress Tracking**: Monitor body measurements, weight, personal records
- **Water Intake**: Track daily water consumption
- **Sleep Logging**: Monitor sleep quality and duration
- **Cardio Tracking**: Log cardio sessions and activities

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Express Validator
- **Password Hashing**: bcryptjs
- **CORS**: Enabled for cross-origin requests

## Installation

1. **Clone the repository** (if applicable) or ensure you have the backend files

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   Create a `.env` file in the root directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/grindset
   JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
   NODE_ENV=development
   ```

4. **Start MongoDB**:
   Make sure MongoDB is running on your system.

5. **Start the server**:
   ```bash
   npm start
   ```
   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile

### Users
- `GET /api/users/stats` - Get user fitness statistics
- `PUT /api/users/calorie-goal` - Update calorie goal
- `PUT /api/users/preferences` - Update user preferences

### Workouts
- `GET /api/workouts/schedule` - Get workout schedule
- `PUT /api/workouts/schedule` - Update workout schedule
- `POST /api/workouts/log` - Log completed workout
- `GET /api/workouts/logs` - Get workout logs
- `GET /api/workouts/stats` - Get workout statistics

### Meals & Nutrition
- `POST /api/meals` - Add meal
- `GET /api/meals` - Get meals (with date filtering)
- `PUT /api/meals/:id` - Update meal
- `DELETE /api/meals/:id` - Delete meal
- `GET /api/meals/nutrition/totals` - Get nutrition totals
- `GET /api/meals/foods/search` - Search food database

### Progress Tracking
- `POST /api/progress` - Add progress entry
- `GET /api/progress` - Get progress entries
- `PUT /api/progress/:id` - Update progress entry
- `DELETE /api/progress/:id` - Delete progress entry
- `GET /api/progress/water` - Get water intake
- `PUT /api/progress/water` - Update water intake
- `POST /api/progress/sleep` - Log sleep
- `GET /api/progress/sleep` - Get sleep logs
- `POST /api/progress/cardio` - Log cardio session
- `GET /api/progress/cardio` - Get cardio logs

## Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Data Models

### User
- Personal information (name, email, age, gender, height, weight)
- Preferences (units, theme)
- Fitness goals (calorie goal, activity level)

### Workout Schedule
- Weekly workout plans
- Exercise details (sets, reps, weight, rest)
- Workout types (push, pull, legs, cardio, etc.)

### Meals
- Food items with nutritional information
- Meal logging with timestamps
- Macro tracking (protein, carbs, fat, calories)

### Progress
- Body measurements and weight tracking
- Personal records (PRs)
- Water intake logging
- Sleep quality tracking
- Cardio session logging

## Development

### Project Structure
```
├── models/          # Database models
│   ├── User.js
│   ├── Workout.js
│   ├── Meal.js
│   └── Progress.js
├── routes/          # API route handlers
│   ├── auth.js
│   ├── users.js
│   ├── workouts.js
│   ├── meals.js
│   └── progress.js
├── middleware/      # Custom middleware
│   └── auth.js
├── server.js        # Main application file
├── package.json
├── .env            # Environment variables
└── README.md
```

### Running Tests
```bash
npm test
```

## Deployment

1. Set up a MongoDB database (local or cloud like MongoDB Atlas)
2. Update `.env` with production values
3. Set `NODE_ENV=production`
4. Use a process manager like PM2 for production
5. Set up proper environment variables for security

## Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Input validation and sanitization
- CORS protection
- Error handling middleware

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions, please create an issue in the repository or contact the development team.