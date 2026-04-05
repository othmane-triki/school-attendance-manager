# School Attendance Manager

A full-stack web application designed for managing school attendance, built with React, Vite, Node.js, Express, and PostgreSQL.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Shadcn UI, Wouter, React Query
- **Backend:** Node.js, Express, Drizzle ORM
- **Database:** PostgreSQL

## Prerequisites

Before you start, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [PostgreSQL](https://www.postgresql.org/)

## Setup Instructions

### 1. Clone the repository

If you haven't already, navigate to your project folder. If you cloned it, go into the directory:
```bash
cd School-Attendance-Manager
```

### 2. Install Dependencies

Install the required npm packages. The project is set up to handle both frontend and backend dependencies from the root:
```bash
npm install
```

### 3. Database Setup

This project uses **PostgreSQL**. 
1. Make sure your PostgreSQL server is running.
2. Create a database named `presence_manager` (or any name you prefer, just make sure it matches your `.env` file).
3. Push the database schema using Drizzle:
   ```bash
   npm run db:push
   ```

### 4. Create the `.env` file

Create a file named `.env` in the root of your project and add the following environment variables:

```env
# Database connection string (replace with your PostgreSQL credentials)
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/presence_manager

# The port your server will run on
PORT=5000

# Secret key for session management
SESSION_SECRET=supersecret123
```
*Note: Make sure to replace `postgres:your_password` with your actual PostgreSQL username and password.*

### 5. Start the Project

To start the development server (which concurrently runs the Vite frontend and the Express backend using `tsx`), run:

```bash
npm run dev
```

The application will be available at `http://localhost:5000`.

## Pushing to your GitHub Account

If you want to push this project to your own GitHub account, follow these steps:

1. **Create a new repository on GitHub:**
   - Go to your GitHub account (https://github.com/new).
   - Name your repository (e.g., `school-attendance-manager`).
   - Leave the repository empty (Do NOT initialize with a README, .gitignore, or license).
   - Click "Create repository".

2. **Connect your local project to GitHub:**
   Open your terminal, ensure you are in the project root (`c:\Users\user\Downloads\School-Attendance-Manager\School-Attendance-Manager`), and run the following commands:

   *(If your project is not already a Git repository, initialize it first by running `git init`)*

   ```bash
   git add .
   git commit -m "Initial project setup"
   ```

   *(Link to your new repository and push - replace `<your-username>` with your GitHub username and `<repo-name>` with the name you chose):*
   ```bash
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git branch -M main
   git push -u origin main
   ```

   *If it asks for credentials, follow the prompts to authorize via the browser or enter your personal access token.*
