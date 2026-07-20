# User Management Dashboard

A modern Next.js user management app for creating, viewing, editing, deleting, and searching users. The project uses a local JSON-backed API to simulate persistence and includes form validation, toast notifications, and a responsive dashboard layout.

## Features

- Create new users
- Edit existing user details
- Delete users with confirmation
- Search and filter users by name, email, role, and status
- View summary cards for active, inactive, pending, and total users
- Local persistence using a JSON file
- Unit and component tests with Jest and Testing Library

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Jest + Testing Library

## Prerequisites

Make sure you have the following installed:

- Node.js 18 or newer
- npm

## Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

## Running the App

Start the development server:

```bash
npm run dev
```

Then open http://localhost:3000 in your browser.

## Testing

Run the test suite:

```bash
npm test
```

Generate coverage:

```bash
npm run test:coverage
```

## Project Structure

```text
src/
  app/
    api/           # API routes for user CRUD operations
    components/    # UI components such as forms, cards, search, and modals
    lib/           # File-based database helper
    types/         # TypeScript interfaces and types
  data/            # JSON storage for users
```

## API Endpoints

- GET /api/users - Fetch all users
- POST /api/users - Create a user
- PUT /api/users/[id] - Update a user
- DELETE /api/users/[id] - Delete a user

## Notes

User data is stored in [src/data/users.json](src/data/users.json), so changes made through the app will persist locally during development.
