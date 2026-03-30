const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
const port = 3000;
const SECRET_KEY = 'mysecretkey';

// Middleware
app.use(express.json());

// Sample users
const users = [
  { id: 1, username: 'admin', password: '1234' }
];

// Sample posts
let posts = [
  {
    id: 1,
    title: 'My first post',
    content: 'Hello everyone! This is my first social media post.',
    author: 'admin'
  },
  {
    id: 2,
    title: 'Learning Express',
    content: 'Express.js makes backend development simple and fast.',
    author: 'admin'
  }
];

// Authentication middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }

    req.user = user;
    next();
  });
}

// Default route
app.get('/', (req, res) => {
  res.send('Social Media API is running...');
});

// Login route
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  const user = users.find(
    user => user.username === username && user.password === password
  );

  if (!user) {
    return res.status(401).json({ message: 'Invalid username or password' });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username },
    SECRET_KEY,
    { expiresIn: '1h' }
  );

  res.json({ message: 'Login successful', token });
});

// GET all posts
app.get('/api/posts', (req, res) => {
  res.json(posts);
});

// GET single post by ID
app.get('/api/posts/:id', (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find(post => post.id === id);

  if (post) {
    res.json(post);
  } else {
    res.status(404).json({ message: 'Post not found' });
  }
});

// POST create a new post (protected)
app.post('/api/posts', authenticateToken, (req, res) => {
  const { title, content, author } = req.body;

  const newPost = {
    id: posts.length + 1,
    title,
    content,
    author
  };

  posts.push(newPost);
  res.status(201).json(newPost);
});

// PUT update a post (protected)
app.put('/api/posts/:id', authenticateToken, (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find(post => post.id === id);

  if (post) {
    post.title = req.body.title || post.title;
    post.content = req.body.content || post.content;
    post.author = req.body.author || post.author;

    res.json(post);
  } else {
    res.status(404).json({ message: 'Post not found' });
  }
});

// DELETE a post (protected)
app.delete('/api/posts/:id', authenticateToken, (req, res) => {
  const id = Number(req.params.id);
  const postIndex = posts.findIndex(post => post.id === id);

  if (postIndex !== -1) {
    const deletedPost = posts.splice(postIndex, 1);
    res.json({
      message: 'Post deleted successfully',
      deletedPost
    });
  } else {
    res.status(404).json({ message: 'Post not found' });
  }
});

// Protected profile route
app.get('/api/profile', authenticateToken, (req, res) => {
  res.json({
    message: 'Protected profile data',
    user: req.user
  });
});

// Start server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});