import express from 'express';
import cors from 'cors';
import db from './database';
import bcrypt from 'bcrypt';

const app = express();
const port = 8055;

app.use(cors());
app.use(express.json());

// Define a type for our user row for better type safety
interface UserRow {
    id: number;
    email: string;
    password: string;
}

app.post('/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const sql = "SELECT * FROM users WHERE email = ?";
  
  db.get(sql, [email], (err, row: UserRow) => {
    if (err) {
      res.status(400).json({"error": err.message});
      return;
    }

    if (!row) {
        console.log(`Login attempt failed: User not found for ${email}`);
        return res.status(401).json({ message: 'Invalid credentials' });
    }

    const passwordMatch = bcrypt.compareSync(password, row.password);

    if (passwordMatch) {
      console.log('Login successful for:', email);
      return res.json({
        message: 'Login successful!',
        token: 'fake-jwt-token-for-demo-purposes-from-db',
      });
    } else {
      console.log('Invalid credentials for:', email);
      return res.status(401).json({ message: 'Invalid credentials' });
    }
  });
});

app.post('/auth/signup', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const salt = bcrypt.genSaltSync(10);
  const hashedPassword = bcrypt.hashSync(password, salt);

  const insert = 'INSERT INTO users (email, password) VALUES (?,?)';
  db.run(insert, [email, hashedPassword], function(err) {
    if (err) {
      // Check for unique constraint violation
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(409).json({ message: "Email already exists." });
      }
      return res.status(500).json({ message: "Error creating user.", error: err.message });
    }
    return res.status(201).json({ message: "User created successfully", userId: this.lastID });
  });
});

app.listen(port, () => {
  console.log(`Backend server listening at http://localhost:${port}`);
});