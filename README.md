# Expense Tracker API

A production-ready RESTful API for tracking personal expenses with JWT authentication. Perfect for portfolio demonstration.

![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.2-brightgreen)
![Java](https://img.shields.io/badge/Java-17-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-blue)
![Swagger](https://img.shields.io/badge/Swagger-OpenAPI-green)

## Features

- **User Authentication**: Register & Login with JWT tokens
- **Expense Management**: Full CRUD operations for expenses
- **Category Management**: Create and organize custom categories
- **Monthly Analytics**: Spending summary with statistics
- **RESTful API**: Built with Spring Boot best practices
- **API Documentation**: Interactive Swagger UI

---

##  Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                         │
│  (React Frontend / Mobile App / Swagger UI)                │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP + JWT
┌──────────────────────────▼──────────────────────────────────┐
│                     CONTROLLER LAYER                        │
│  AuthController │ ExpenseController │ CategoryController    │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                      SERVICE LAYER                          │
│   AuthService │ ExpenseService │ CategoryService           │
│         (Business Logic & Validations)                     │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                    REPOSITORY LAYER                         │
│   UserRepository │ ExpenseRepository │ CategoryRepository   │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                      DATABASE LAYER                         │
│                     PostgreSQL                              │
└─────────────────────────────────────────────────────────────┘
```

### Project Structure

```
expense-tracker-api/
├── src/main/java/com/iker/expensetracker/
│   ├── config/           # Security, JWT, Swagger config
│   ├── controller/      # REST endpoints
│   ├── service/         # Business logic
│   ├── repository/     # Database access
│   ├── model/          # JPA entities
│   ├── dto/            # Request/Response objects
│   ├── exception/      # Error handling
│   └── util/           # Utilities
└── src/main/resources/
    └── application.yml # Configuration
```

---

##  Technology Stack

| Category | Technology |
|----------|------------|
| Language | Java 17 |
| Framework | Spring Boot 3.2.2 |
| Security | Spring Security + JWT |
| Database | PostgreSQL |
| ORM | Spring Data JPA (Hibernate) |
| Documentation | SpringDoc OpenAPI (Swagger) |
| Build Tool | Maven |

---

## Getting Started

### Prerequisites

- Java 17+
- PostgreSQL
- Maven

### Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE expenses;
```

### Configuration

Update [`src/main/resources/application.yml`](src/main/resources/application.yml):

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/expenses
    username: postgres
    password: your_password
```

### Run the Application

```bash
mvn spring-boot:run
```

### Access Points

| Service | URL |
|---------|-----|
| API | http://localhost:8080 |
| Swagger UI | http://localhost:8080/swagger-ui.html |
| API Docs (JSON) | http://localhost:8080/v3/api-docs |

---

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login & get JWT |

### Expenses

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/expenses` | List all expenses |
| GET | `/expenses/{id}` | Get expense by ID |
| POST | `/expenses` | Create expense |
| PUT | `/expenses/{id}` | Update expense |
| DELETE | `/expenses/{id}` | Delete expense |
| GET | `/expenses/summary/monthly` | Monthly analytics |

###  Categories

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/categories` | List categories |
| POST | `/categories` | Create category |
| DELETE | `/categories/{id}` | Delete category |

---

## Example API Requests

### 1. Register User

```bash
curl -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Response:**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "USER"
  }
}
```

### 2. Login

```bash
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### 3. Create Category (Requires JWT)

```bash
curl -X POST http://localhost:8080/categories \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"name": "Food"}'
```

### 4. Create Expense

```bash
curl -X POST http://localhost:8080/expenses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "amount": 25.50,
    "description": "Lunch at restaurant",
    "categoryId": 1,
    "date": "2026-02-28"
  }'
```

### 5. Get Monthly Summary

```bash
curl -X GET "http://localhost:8080/expenses/summary/monthly?year=2026&month=2" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
{
  "totalAmount": 1250.75,
  "highestCategory": "Food",
  "averageDailyExpense": 41.69,
  "year": 2026,
  "month": 2
}
```

---

## Security

- **Public Endpoints**: `/auth/register`, `/auth/login`, `/swagger-ui/**`, `/v3/api-docs/**`
- **Protected Endpoints**: All other endpoints require valid JWT
- **Password Encryption**: BCrypt
- **Token Expiration**: 24 hours

---

## Portfolio Highlights

This project demonstrates:

**Clean Architecture** - Separation of concerns (Controller → Service → Repository)  
**RESTful Design** - Proper HTTP methods, status codes, and resource naming  
**JWT Authentication** - Secure stateless authentication  
**Database Design** - Relational data modeling with JPA/Hibernate  
**API Documentation** - Interactive Swagger UI  
**Error Handling** - Global exception handling  
**DTO Pattern** - Clean data transfer between layers  
**Code Quality** - Lombok, validation, best practices  

---

## Frontend Demo

A React frontend is included in [`expense-tracker-frontend/`](expense-tracker-frontend/) for portfolio demonstration.

### Run Frontend

```bash
cd expense-tracker-frontend
npm install
npm run dev
```

The frontend will be available at http://localhost:3000

---

## License

MIT License - Feel free to use this for your portfolio!

---

## Author

**Iker**

- Email: ikergc1989@gmail.com

Built with ❤️ using Spring Boot
