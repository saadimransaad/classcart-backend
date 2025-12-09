const express = require('express');
const path = require('path');
const { MongoClient, ObjectId } = require('mongodb');
const cors = require('cors');

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Logger middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

// MongoDB Connection
const uri = 'mongodb+srv://saad:saad@cluster0.53v2iwe.mongodb.net/?retryWrites=true&w=majority';
const client = new MongoClient(uri);
let lessonsCollection, ordersCollection;

async function connectDB() {
  try {
    await client.connect();
    const db = client.db('classcart');
    lessonsCollection = db.collection('lessons');
    ordersCollection = db.collection('orders');
    console.log('MongoDB connected');
  } catch (err) {
    console.error('DB connection failed:', err);
  }
}
connectDB();

// GET lessons
app.get('/lessons', async (req, res) => {
  try {
    const lessons = await lessonsCollection.find().toArray();
    res.json(lessons);
  } catch (err) {
    console.error('Error fetching lessons:', err);
    res.status(500).send('Failed to fetch lessons');
  }
});

// POST order
// POST new order
app.post('/orders', async (req, res) => {
  try {
    const order = req.body;
    const result = await ordersCollection.insertOne(order);
    res.status(201).json({ message: "Order saved successfully", orderId: result.insertedId });
  } catch (err) {
    console.error("Error inserting order:", err);
    res.status(500).json({ error: "Failed to save order" });
  }
});



// PUT lesson update
app.put('/lessons/:id', async (req, res) => {
  try {
    const lessonId = req.params.id;
    const newSpace = req.body.space;
    await lessonsCollection.updateOne(
      { _id: new ObjectId(lessonId) },
      { $set: { space: newSpace } }
    );
    res.json({ message: 'Lesson space updated' });
  } catch (err) {
    console.error('Error updating lesson:', err);
    res.status(500).json({ message: 'Failed to update lesson' });
  }
});

// Start server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
