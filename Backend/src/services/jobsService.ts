import { supabaseAdmin } from '../config/supabase';

// ============ Job Interface ============

export interface Job {
  id?: string;
  job_title: string;
  description: string;
  role: string;
  application_link: string;
  apply_by_date: string;
  location: string;
  employment_type: string;
  experience_level: string;
  salary?: string;
  status?: 'draft' | 'published';
  created_at?: string;
  updated_at?: string;
  created_by?: string;
}

// ============ Job Operations (Admin Only) ============

// Admin: Create job
export const createJob = async (job: Job, adminId?: string) => {
  try {
    console.log('Creating job:', { job, adminId });
    const { data, error } = await supabaseAdmin
      .from('jobs')
      .insert([{
        job_title: job.job_title,
        description: job.description,
        role: job.role,
        application_link: job.application_link,
        apply_by_date: job.apply_by_date,
        location: job.location,
        employment_type: job.employment_type,
        experience_level: job.experience_level,
        salary: job.salary || null,
        status: job.status || 'draft',
        created_by: adminId || null,
      }])
      .select()
      .single();

    if (error) {
      console.error('Error creating job:', error);
      throw error;
    }
    console.log('Job created successfully:', data);
    return data;
  } catch (err: any) {
    console.error('Exception creating job:', err);
    throw err;
  }
};

// Admin: Update job
export const updateJob = async (id: string, updates: Partial<Job>) => {
  const { data, error } = await supabaseAdmin
    .from('jobs')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Admin: Delete job
export const deleteJob = async (id: string) => {
  const { error } = await supabaseAdmin
    .from('jobs')
    .delete()
    .eq('id', id);

  if (error) throw error;
  return true;
};

// Admin: Get all jobs
export const getJobsByAdmin = async () => {
  const { data, error } = await supabaseAdmin
    .from('jobs')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
};

// ============ Job Operations (Public/User Read-Only) ============

// User: Get all published jobs
export const getPublishedJobs = async () => {
  try {
    console.log('📍 Fetching published jobs from database...');
    const { data, error, status } = await supabaseAdmin
      .from('jobs')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('❌ Supabase error fetching jobs:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code,
      });
      throw new Error(`Failed to fetch jobs: ${error.message}`);
    }

    console.log(`✅ Successfully fetched ${data?.length || 0} published jobs`);
    return data || [];
  } catch (err: any) {
    console.error('❌ Exception in getPublishedJobs:', err);
    throw err;
  }
};

// User: Get single published job by ID
export const getPublishedJobById = async (id: string) => {
  try {
    console.log(`📍 Fetching published job with ID: ${id}`);
    const { data, error } = await supabaseAdmin
      .from('jobs')
      .select('*')
      .eq('id', id)
      .eq('status', 'published')
      .single();

    if (error) {
      console.error('❌ Supabase error fetching job:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
      });
      throw error;
    }

    console.log(`✅ Successfully fetched job: ${id}`);
    return data;
  } catch (err: any) {
    console.error('❌ Exception in getPublishedJobById:', err);
    throw err;
  }
};
