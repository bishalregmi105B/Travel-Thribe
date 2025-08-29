# Nepal Tourism API

A comprehensive Flask-based REST API for managing tourism data in Nepal, including places, reviews, weather, events, and more.

## Features

- **Complete Tourism Database**: Countries, states, cities, places, categories, reviews, weather data, events, tips
- **RESTful API**: Clean, well-organized endpoints following REST principles
- **SQLAlchemy ORM**: Database models with relationships and validation
- **Pagination**: All list endpoints support pagination
- **Search**: Full-text search across places and global search
- **Image Management**: Support for place images with metadata
- **Review System**: User reviews with ratings and approval workflow
- **Weather Data**: Monthly weather information for places
- **Events**: Tourism events with scheduling and recurrence
- **Tips & Recommendations**: User-generated and verified tips
- **Dashboard Analytics**: Statistics and insights

## Quick Setup

### Option 1: Automated Setup (Recommended)

```bash
cd api
python setup.py
```

This will:
- Install all Python dependencies
- Create a `.env` file with default configuration
- Provide next steps for database setup

### Option 2: Manual Setup

1. **Install Dependencies**
```bash
cd api
pip install -r requirements.txt
```

2. **Create Environment File**
```bash
cp .env.example .env  # Edit with your database credentials
```

3. **Database Setup**
   - Create MySQL database: `CREATE DATABASE tourism_db;`
   - Import schema: `mysql -u root -p tourism_db < "../-- Tourism Site Database Schema.sql"`

4. **Test Setup** (Optional)
```bash
python test_setup.py
```

5. **Run the Application**
```bash
python app.py
```

The API will be available at `http://localhost:5000`

### Environment Variables

Update your `.env` file:

```env
# Database Configuration
DATABASE_URL=mysql+pymysql://username:password@localhost/tourism_db

# Flask Configuration  
SECRET_KEY=your-super-secret-key-change-in-production
FLASK_ENV=development

# API Configuration
API_VERSION=v1
```

## API Endpoints

### Core Resources

- **Countries**: `/api/v1/countries`
- **Places**: `/api/v1/places`
- **Categories**: `/api/v1/categories`
- **Reviews**: `/api/v1/reviews`
- **Images**: `/api/v1/images`
- **Tags**: `/api/v1/tags`
- **Weather**: `/api/v1/weather`
- **Events**: `/api/v1/events`
- **Tips**: `/api/v1/tips`

### Utility Endpoints

- **Search**: `/api/v1/search`
- **Dashboard**: `/api/v1/dashboard`
- **Health Check**: `/api/health`

### Example API Calls

```bash
# Get all places
curl http://localhost:5000/api/v1/places

# Get featured places
curl http://localhost:5000/api/v1/places/featured

# Search places
curl http://localhost:5000/api/v1/places/search?q=everest

# Get place details
curl http://localhost:5000/api/v1/places/1

# Get dashboard stats
curl http://localhost:5000/api/v1/dashboard/stats
```

## Environment Variables

Create a `.env` file in the api directory:

```env
DATABASE_URL=mysql+pymysql://username:password@localhost/tourism_db
SECRET_KEY=your-secret-key-here
FLASK_ENV=development
```

## Database Models

The API includes comprehensive models for:

- **Location Hierarchy**: Country → State → City
- **Places**: Main tourism destinations with rich metadata
- **Categories**: Hierarchical categorization of places
- **Reviews**: User reviews with ratings and approval system
- **Images**: Place photos with metadata and organization
- **Tags**: Flexible tagging system for places
- **Weather**: Monthly weather data for places
- **Events**: Tourism events with scheduling
- **Tips**: User recommendations and tips
- **SEO**: Search engine optimization metadata

## API Features

### Filtering & Pagination

Most endpoints support filtering and pagination:

```bash
# Pagination
GET /api/v1/places?page=1&per_page=20

# Filtering
GET /api/v1/places?category_id=1&country_id=1&featured=true

# Sorting
GET /api/v1/places?sort=rating
```

### Search Capabilities

```bash
# Place search
GET /api/v1/places/search?q=temple&category_id=1

# Global search
GET /api/v1/search?q=kathmandu

# Nearby places
GET /api/v1/places/nearby?lat=27.7172&lng=85.3240&radius=50
```

### Error Handling

The API returns consistent error responses:

```json
{
  "error": "Not found",
  "message": "Place not found"
}
```

## Production Deployment

For production deployment:

1. Set `FLASK_ENV=production`
2. Use a proper WSGI server like Gunicorn:
```bash
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```
3. Set up proper database with connection pooling
4. Configure reverse proxy (nginx)
5. Set up SSL/TLS certificates
6. Configure logging and monitoring

## Frontend Integration

The API is designed to work with the Next.js frontend in the `src` directory. The frontend includes:

- TypeScript type definitions (`src/lib/types.ts`)
- API client library (`src/lib/api.ts`)
- React components that consume the API

To connect the frontend:

1. Ensure the API is running on `http://localhost:5000`
2. The frontend will automatically connect to the API
3. If deploying, update `NEXT_PUBLIC_API_URL` in your environment

## Contributing

1. Follow the existing code structure and patterns
2. Add proper error handling and validation
3. Include docstrings for new functions and classes
4. Test your endpoints before submitting
5. Update this README if adding new features
