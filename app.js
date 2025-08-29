// server/app.js
const express = require('express');
const bodyParser = require('body-parser');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');
const auth = require('./auth');
require('dotenv').config();


const app = express();
app.use(bodyParser.json());

const path = require('path');
app.use(express.static(path.join(__dirname, 'public')));


app.get('/', (req, res) => {
    res.send('Hello from backend!');
});

// Registration endpoint
app.post('/register', async (req, res) => {
    console.log('Received registration:', req.body);
    try {
        const { email, password, role, full_name, department, program, semester, designation } = req.body;
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Start transaction
        const connection = await db.getConnection();
        await connection.beginTransaction();
        
        try {
            // Insert into users table
            const [userResult] = await connection.query(
                'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
                [email, hashedPassword, role]
            );
            
            const userId = userResult.insertId;
            
            // Insert into role-specific table
            if (role === 'student') {
                await connection.query(
                    'INSERT INTO students (id, full_name, department, program, semester) VALUES (?, ?, ?, ?, ?)',
                    [userId, full_name, department, program, semester]
                );
            } else {
                await connection.query(
                    'INSERT INTO teachers (id, full_name, department, designation) VALUES (?, ?, ?, ?)',
                    [userId, full_name, department, designation]
                );
            }
            
            await connection.commit();
            res.status(201).json({ message: 'Registration successful' });
                } catch (err) {
            console.error('Insert error:', err); // ✅ ADD THIS
            await connection.rollback();
            res.status(400).json({ error: 'Database insert failed' });
        } finally {
            connection.release();
        }
   } catch (error) {
    console.error('Insert error:', error);
    if (error.code === 'ER_DUP_ENTRY') {
        res.status(400).json({ error: 'Email already exists. Please login or use a different email.' });
    } else {
        res.status(400).json({ error: 'Registration failed due to server error.' });
    }
}
});

// Login endpoint
app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log('Login attempt:', email, password);
        
        // Find user
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        const user = users[0];
        
        if (users.length === 0) {
    console.log('❌ No user found with email:', email);
    return res.status(401).json({ error: 'Invalid credentials' });
}

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        // Create JWT token
        const token = jwt.sign(
  { id: user.id, role: user.role },
  process.env.JWT_SECRET || 'mySuperSecretKey123',
  { expiresIn: '1h' }
);

        
        res.json({ token, role: user.role });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Login failed' });
    }
});

// Protected routes
app.get('/student/dashboard', auth.authenticate('student'), (req, res) => {
    res.json({ message: 'Student dashboard' });
});

app.get('/teacher/dashboard', auth.authenticate('teacher'), (req, res) => {
    res.json({ message: 'Teacher dashboard' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});