import { Router, Request, Response } from 'express';
import * as jobsService from '../services/jobsService';

const router = Router();

// ============ Public Job Routes (Read-Only) ============

// GET: Get all published jobs
router.get('/', async (req: Request, res: Response) => {
  try {
    console.log('🔎 GET /api/jobs - Fetching all published jobs');
    const jobs = await jobsService.getPublishedJobs();
    console.log(`✅ Job fetch successful: ${jobs?.length || 0} jobs returned`);
    res.json({ 
      success: true, 
      data: jobs,
      count: jobs?.length || 0
    });
  } catch (error: any) {
    console.error('❌ Error in GET /api/jobs:', {
      message: error.message,
      error: error.toString(),
      stack: error.stack,
    });
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch jobs',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal Server Error'
    });
  }
});

// GET: Get single published job by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    console.log(`🔎 GET /api/jobs/${id} - Fetching single job`);
    const job = await jobsService.getPublishedJobById(id);

    if (!job) {
      console.log(`⚠️  Job not found: ${id}`);
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    console.log(`✅ Job fetch successful: ${id}`);
    res.json({ success: true, data: job });
  } catch (error: any) {
    console.error(`❌ Error in GET /api/jobs/${req.params.id}:`, {
      message: error.message,
      error: error.toString(),
      stack: error.stack,
    });
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch job',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal Server Error'
    });
  }
});

export default router;
