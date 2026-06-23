# Task Management Application - Backend

This is the backend API for the Task Management Application, built with Node.js and Express.

## Prerequisites

Before you begin, make sure you have the following installed:
- [Node.js](https://nodejs.org/) (LTS recommended)
- A running instance of MongoDB (either locally or via MongoDB Atlas)

## Setup & Running Locally

1. **Install Dependencies**
   Navigate to the `backend` directory in your terminal and install the required packages:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   There is an `.env.example` file included. Copy it to create your own `.env` file:
   ```bash
   cp .env.example .env
   ```
   *Note: Open the `.env` file and make sure to add your MongoDB connection string and any other required secrets.*

3. **Start the Development Server**
   Run the following command to start the server:
   ```bash
   npm run dev
   ```
   This will start the app using `nodemon` (so it automatically restarts when you save files). By default, the API will run on `http://localhost:5000` (or the port specified in your `.env`).

## Additional Commands
- **Start locally (explicit env):** `npm run start:local`
- **Start for production:** `npm run start:prod`
- **Format code:** `npm run format`
- **Build Docker Image:** `npm run docker:build`