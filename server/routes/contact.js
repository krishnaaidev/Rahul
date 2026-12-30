import express from 'express';
import mongoose from 'mongoose';
import Message from '../models/Message.js';

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

router.post('/contact', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        error: 'Name, email, and message are required.',
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid email address.',
      });
    }

    // Save to MongoDB when connected; otherwise acknowledge receipt cleanly
    if (mongoose.connection.readyState === 1) {
      const saved = await Message.create({ name, email, subject, message });
      return res.status(201).json({
        success: true,
        message: 'Message saved! Thanks for reaching out.',
        id: saved._id,
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Message received! (Connect MongoDB to persist messages.)',
    });
  } catch (err) {
    console.error('Contact form error:', err);
    return res.status(500).json({
      success: false,
      error: 'Something went wrong. Please try again later.',
    });
  }
});

export default router;
