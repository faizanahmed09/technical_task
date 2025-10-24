# Weather Monitoring System

A distributed weather data collection system using Redis job queues, automated scheduling, and PostgreSQL storage. Built with Next.js, TypeScript, and Docker.

## Setup

**Requirements:**
- Docker Desktop or Docker Engine with Docker Compose

**Installation:**
```bash
docker compose up --build
```

This single command will:
- Build all Docker images
- Start PostgreSQL and Redis
- Initialize the database schema
- Launch the Next.js app, worker, and producer
Make the app available at http://localhost:3000

## Architecture

The system consists of four services:

**App** (`/app`) - Next.js frontend and API
- Dashboard for manual job triggering
- Weather data visualization
- REST API endpoints

**Producer** (`/producer`) - Scheduler service
- Enqueues jobs every 60 seconds
- Records job metadata in PostgreSQL

**Worker** (`/worker`) - Consumer service
- Processes jobs from Redis queue
- Fetches data from Open-Meteo API
- Updates PostgreSQL with weather data

**Infrastructure**
- Redis: Job queue management
- PostgreSQL: Data persistence

## Project Structure

```
technical_task/
├── app/                    # Next.js frontend + API
├── worker/                 # TypeScript consumer service
├── producer/               # TypeScript scheduler service
├── docker-compose.yml      # Container orchestration
├── init-db.sql            # Database schema
└── README.md
```

## Database Schema

**weather_data** - Stores current weather for each city
```sql
CREATE TABLE weather_data (
    id SERIAL PRIMARY KEY,
    city VARCHAR(100) UNIQUE NOT NULL,
    temperature DECIMAL(5, 2) NOT NULL,
    wind_speed DECIMAL(5, 2) NOT NULL,
    last_updated TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

**job_history** - Tracks job execution
```sql
CREATE TABLE job_history (
    id SERIAL PRIMARY KEY,
    job_id VARCHAR(255) NOT NULL,
    source VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMP
);
```

## How It Works

**Manual Trigger:**
1. User clicks "Fetch Weather Now"
2. Job enqueued to Redis
3. Worker processes job and fetches weather data
4. Data stored in PostgreSQL (upsert by city)

**Automated:**
1. Producer enqueues job every 60 seconds
2. Worker processes and updates database
3. Latest data always available via API

## Environment Variables

Services communicate via Docker network using environment variables:

- `REDIS_HOST` - Redis hostname
- `REDIS_PORT` - Redis port
- `DATABASE_URL` - PostgreSQL connection string

All configured in `docker-compose.yml`

## Usage

**View Dashboard:**
http://localhost:3000

**View Weather Data:**
http://localhost:3000/weather

**Stop System:**
```bash
docker compose down
```

**View Logs:**
```bash
docker compose logs -f [service_name]
```

## API Endpoints

**POST /api/job** - Enqueue weather fetch job
```json
{"success": true, "jobId": "1"}
```

**GET /api/jobs** - Get job history
```json
{
  "success": true,
  "data": [{"job_id": "1", "source": "manual", "status": "completed"}]
}
```

**GET /api/weather** - Get current weather data
```json
{
  "success": true,
  "data": [{"city": "London", "temperature": 15.2, "wind_speed": 12.5}]
}
```

## Technical Details

**Stack:**
- Next.js (Frontend + API)
- TypeScript (All services)
- Redis + BullMQ (Job queue)
- PostgreSQL (Data storage)
- Docker Compose (Orchestration)

**Features:**
- Producer-consumer pattern with Redis queue
- Automated job scheduling (60s interval)
- Upsert logic for weather data (one record per city)
- Health checks for service dependencies
- Concurrent job processing
- External API integration (Open-Meteo)

**Cities Tracked:**
London, New York, Tokyo, Cairo

## Troubleshooting

**Port conflicts:** Ensure ports 3000, 5432, 6379 are available

**Services not starting:** Check Docker is running, try `docker compose down -v`

**No data appearing:** Check worker logs with `docker compose logs worker`