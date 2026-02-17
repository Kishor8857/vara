import { Router, Request, Response } from 'express';
import * as eventsService from '../services/eventsService';
import * as adminService from '../services/adminService';

const router = Router();

// ============ Public Event Routes (Read-Only) ============

// GET: Get all published announcements (must be before /:id route)
router.get('/announcements', async (req: Request, res: Response) => {
  try {
    console.log('🔎 GET /api/events/announcements - Fetching all announcements');
    const announcements = await adminService.getPublishedAnnouncements();
    console.log(`✅ Announcements fetch successful: ${announcements?.length || 0} announcements returned`);
    res.json({ 
      success: true, 
      data: announcements,
      count: announcements?.length || 0
    });
  } catch (error: any) {
    console.error('❌ Error in GET /api/events/announcements:', {
      message: error.message,
      error: error.toString(),
      stack: error.stack,
    });
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch announcements',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal Server Error'
    });
  }
});

// GET: Get all published events
router.get('/', async (req: Request, res: Response) => {
  try {
    console.log('🔎 GET /api/events - Fetching all published events');
    const events = await eventsService.getPublishedEvents();
    console.log(`✅ Event fetch successful: ${events?.length || 0} events returned`);
    res.json({ 
      success: true, 
      data: events,
      count: events?.length || 0
    });
  } catch (error: any) {
    console.error('❌ Error in GET /api/events:', {
      message: error.message,
      error: error.toString(),
      stack: error.stack,
    });
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch events',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal Server Error'
    });
  }
});

// GET: Get single published event by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    console.log(`🔎 GET /api/events/${id} - Fetching single event`);
    const event = await eventsService.getPublishedEventById(id);

    if (!event) {
      console.log(`⚠️  Event not found: ${id}`);
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    console.log(`✅ Event fetch successful: ${id}`);
    res.json({ success: true, data: event });
  } catch (error: any) {
    console.error(`❌ Error in GET /api/events/${req.params.id}:`, {
      message: error.message,
      error: error.toString(),
      stack: error.stack,
    });
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch event',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal Server Error'
    });
  }
});

export default router;
