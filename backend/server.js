//Main backend file for express, db connectivity

import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import routes from './routes.js';

//Load environment variables
dotenv.config();

//express app
const app = express()
const PORT = process.env.PORT || 5000;
const mongoDBURL = process.env.mongoDBURL;
const frontendURL = process.env.frontendURL || "http://localhost:5173";
const SECRET_KEY = process.env.SECRET_KEY;

// Middleware - CORS
app.use(cors({
    origin: frontendURL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'], // ✅ Added PATCH for registration updates
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['Set-Cookie'],
}))
console.log("CORS Allowed Origin:", frontendURL);

app.use(express.json()); // Allow JSON requests

// ===== DETAILED LOGGING MIDDLEWARE =====
app.use((request, response, next) => {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`🌐 ${request.method} ${request.path}`);
    console.log('📦 Body:', request.body);
    console.log('📋 Params:', request.params);
    console.log('🔍 Query:', request.query);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    next();
})

// ===== ROOT ROUTE =====
app.get('/', (request, response) => {
    response.json({ 
        msg: 'hello world from Team Ascending - backend',
        status: 'running',
        port: PORT 
    })
})

// ===== ALL API ROUTES (NO PREFIX) =====
app.use(routes); // ✅ Routes at root level: /events, /members, etc.

// ===== 404 HANDLER (Must be AFTER routes) =====
app.use((req, res) => {
    console.log('❌ 404 NOT FOUND:', req.method, req.path);
    res.status(404).json({ 
        error: 'Route not found',
        path: req.path,
        method: req.method,
        availableRoutes: [
            'GET /events',
            'POST /events/:id/register',
            'GET /events/my-registrations/:userId',
            'GET /members',
            'GET /volunteers'
        ]
    });
});

// ===== MongoDB Connection =====
mongoose.connect(mongoDBURL)
.then(() => {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ MongoDB Connected Successfully');
    console.log('📂 Database:', mongoose.connection.name);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    app.listen(PORT, () => {
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`✅ Server Running on Port ${PORT}`);
        console.log(`📍 API Base URL: http://localhost:${PORT}`);
        console.log(`📍 Test: http://localhost:${PORT}/events`);
        console.log(`📍 Frontend: ${frontendURL}`);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    })
})
.catch((error) => {
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.error('❌ MongoDB Connection Error:');
    console.error(error);
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
});