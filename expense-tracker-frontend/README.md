# Expense Tracker Frontend

A modern React frontend for the Expense Tracker API, designed for portfolio demonstration.

## Features

- **Authentication**: Register and Login with JWT
- **Dashboard**: View monthly spending summary
- **Expense Management**: Create, read, update, delete expenses
- **Category Management**: Organize expenses by category
- **Responsive Design**: Works on desktop and mobile

## Tech Stack

- React 18
- Vite
- Axios
- React Router

## Getting Started

### Prerequisites

- Node.js 18+
- Running backend API (http://localhost:8080)

### Installation

```bash
cd expense-tracker-frontend
npm install
npm run dev
```

The app will start at http://localhost:3000

### Build for Production

```bash
npm run build
```

## Project Structure

```
expense-tracker-frontend/
├── src/
│   ├── api.js          # API service
│   ├── App.jsx         # Main component
│   ├── index.css       # Styles
│   └── main.jsx        # Entry point
├── index.html
├── package.json
└── vite.config.js
```

## Connecting to Backend

The frontend expects the backend API at `http://localhost:8080`. 

To change the API URL, edit `src/api.js`:

```javascript
const API_BASE_URL = 'http://localhost:8080'; // Change this
```

## Screenshots

### Login Page
Modern login form with registration toggle.

### Dashboard
- Monthly spending total
- Highest spending category
- Daily average expense
- Recent expenses list
- Category management

## License

MIT
