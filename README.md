# TripVibe India — Full-Stack Travel Discovery & Trip Management Platform

TripVibe is a full-stack Indian travel discovery, hotel reservation, and personal trip-planning web application built with **React (TypeScript)**, **Spring Boot (Java 21)**, and **MySQL**.

Designed around a two-experience interface—a **Public Travel Discovery Website** and a **Logged-in Traveler Studio**—TripVibe combines live state-by-state Indian travel data with simulated hotel bookings in INR (`₹`), customizable day-by-day itineraries, and an interactive budget-versus-actual expense calculator.

---

## Key Features

### Public Discovery Experience
- **India-Focused Live Exploration:** Dynamically discover cities across **Maharashtra** and every **Indian State & Union Territory** with live autocomplete (zero hardcoded city or state lists).
- **Real-Time Travel Data Integration:** Fetches coordinates, Wikipedia destination summaries, nearby hotels/resorts (OpenStreetMap Overpass API), and live current weather (Open-Meteo).
- **Destination Details & Reviews:** Interactive photo gallery, best time to visit, attractions, nearby stays, estimated daily budget in `₹`, and verified traveler reviews.
- **Hotel Search & Simulated Booking:** Filter stays by Indian state, nightly rate (`₹`), rating, and amenities; fetch live nearby stays for any Indian city on demand; confirm or cancel simulated hotel reservations.

### Logged-in Traveler Studio
- **Traveler Dashboard:** Real-time overview of Upcoming, Completed, and Cancelled trips, next upcoming travel dates, and active hotel spend (`₹`).
- **My Trips Hub:** Manage trip lifecycles (`PLANNED`, `COMPLETED`, `CANCELLED`) with formatted travel date ranges and automatic linking to confirmed hotel bookings.
- **Day-by-Day Itinerary Builder:** Add, inline-edit, delete, and persistently reorder activities with customizable day titles (e.g., *Day 1 – Arrival*, *Day 2 – North Goa*).
- **Trip Expense Calculator (`₹`):** Auto-saved pre-trip cost estimator (Hotel, Food, Transport, Activities, Other) compared against MySQL-logged actual expenses with per-category variance progress bars.
- **JWT Authentication:** Stateless Spring Security + BCrypt password hashing with protected user routes and ownership checks.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Axios, Lucide React |
| **Backend** | Spring Boot 4.2.0, Java 21, Spring Web MVC, Spring Data JPA, Spring Security, JJWT (`0.12.6`), Lombok |
| **Database** | MySQL 8 |
| **Live External APIs** | OpenStreetMap (Nominatim & Overpass), CountriesNow API, Open-Meteo Weather API, Wikipedia REST API |

---

## Project Structure

```text
TripVibe/
├── Backend/
│   ├── src/main/java/com/tripvibe/backend/
│   │   ├── controller/     # Auth, Destinations, Hotels, Bookings, Trips, Itineraries, Reviews, LiveExplore
│   │   ├── dto/            # Request & response validation DTOs
│   │   ├── entity/         # JPA entities (User, Destination, Hotel, Booking, Trip, Itinerary, Expense, Review)
│   │   ├── exception/      # Global exception handler
│   │   ├── repository/     # Spring Data JPA repositories
│   │   ├── security/       # JWT filter, token utility, Spring Security & CORS config
│   │   └── service/        # LiveTravelService (India-filtered live API integration)
│   ├── src/main/resources/application.properties
│   ├── Dockerfile
│   └── pom.xml
└── Frontend/
    ├── src/
    │   ├── api/            # Axios client with JWT interceptor
    │   ├── components/     # PublicNavbar, DashboardLayout, Footer
    │   ├── context/        # AuthContext & state management
    │   ├── pages/          # Home, Explore, Destinations, Hotels, Dashboard, Trips, Itinerary, Expenses, Bookings, Profile, Auth
    │   ├── types/          # TypeScript domain interfaces
    │   └── utils/          # INR formatting, date ranges & catalog helpers
    ├── vercel.json
    └── package.json
```

---

## Getting Started (Local Setup)

### Prerequisites
- **Java 21** & Maven
- **Node.js 20+** & npm
- **MySQL 8+**

### 1. Clone the Repository
```bash
git clone [https://github.com/Veda1603/TripVibe.git](https://github.com/Veda1603/TripVibe.git)
cd TripVibe
```

### 2. Configure the Database
Create a MySQL database named `tripvibe_db`:
```sql
CREATE DATABASE tripvibe_db;
```
Update `Backend/src/main/resources/application.properties` (or set environment variables `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`):
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/tripvibe_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=your_mysql_password
spring.jpa.hibernate.ddl-auto=update
```

### 3. Run the Backend (Spring Boot)
```bash
cd Backend
./mvnw clean spring-boot:run
```
On Windows PowerShell/CMD:
```powershell
cd Backend
.\mvnw.cmd clean spring-boot:run
```
Backend starts at `http://localhost:8080`.

### 4. Run the Frontend (React + Vite)
Open a second terminal:
```bash
cd Frontend
npm install
npm run dev
```
Frontend starts at `http://localhost:5173`.

---

## Key API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register`, `/api/auth/login` | Public | User registration & JWT login |
| `GET` | `/api/live/states` | Public | Fetch all Indian states & UTs dynamically |
| `GET` | `/api/live/cities?state={state}` | Public | Fetch live cities inside an Indian state |
| `GET` | `/api/live/suggest?q={query}` | Public | India-filtered live place autocomplete |
| `GET` | `/api/live/explore?query={city}` | Public | Sync Indian city, nearby hotels & live weather |
| `GET` | `/api/destinations`, `/api/hotels` | Public | Browse synced Indian destinations & hotels |
| `POST` / `PATCH` | `/api/bookings`, `/api/bookings/{id}/cancel` | Authenticated | Create & cancel simulated hotel bookings |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/trips/**` | Authenticated | Manage trips, statuses & expenses |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/itineraries/**` | Authenticated | Manage & reorder day-by-day activities |
| `GET` / `POST` | `/api/reviews/**` | GET Public / POST Auth | View & submit stay reviews |

---

## Author

**Vaidehi Patil**  
GitHub: [@Veda1603](https://github.com/Veda1603)