const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const {type}=require('os');
const app = express();

const PORT=3000;
const MONGO_URI='mongodb://localhost:27017/event';
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended:true}));
const connectDb=async()=>{
  try{
    await mongoose.connect(MONGO_URI);
    console.log('connected to mongoDb');
  }
  catch(err){
    console.error('Error connecting to mongoDb');
    process.exit(1);
  }
}
const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  date: {
    type: Date, // Consider using Date instead of Number
    required: true
  },
  location: {
    type: String,
    required: true
  },
  notes: {
    type: String,
    required: true
  }
});
const Event = mongoose.model('Event', eventSchema);

// POST route
app.post('/event', async (req, res) => {
  try {
    const { title, date, location, notes } = req.body;
    const newEvent = new Event({ title, date, location, notes });
    await newEvent.save();
    res.status(201).json(newEvent);
  } catch (error) {
    console.error('Error saving event:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET route
app.get('/event', async (req, res) => {
  try {
    const events = await Event.find();
    res.json(events);
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/event/:id', async (req, res) => {
  try {
    const deletedEvent = await Event.findByIdAndDelete(req.params.id);
    if (!deletedEvent) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

connectDb().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
});


