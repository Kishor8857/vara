import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import { supabaseAdmin } from '../config/supabase';
import { generateToken } from '../utils/jwt';
import { uploadToSupabase } from '../utils/fileUpload';
import { LoginRequest, AuthResponse } from '../types';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    console.log('\n🔍 === NEW REGISTRATION REQUEST ===');
    console.log('📨 Raw req.body keys:', Object.keys(req.body));
    console.log('📨 Raw req.body:', JSON.stringify(req.body, null, 2));

    // Extract all form fields
    const {
      // Step 1
      fullName,
      gender,
      ageCategory,
      bloodGroup,
      varaWhatsappGroup,
      // Step 2
      companyName,
      jobTitle,
      visaStatus,
      yearsInUAE,
      monthsInUAE,
      totalIndustryExperience,
      primaryAreaOfWork,
      // Step 3
      skillsets,
      otherSkill,
      portfolioLink,
      // Step 4
      interestedInVolunteering,
      volunteeringAreas,
      // Step 5
      country,
      emirate,
      areaName,
      countryCode,
      contactNumber,
      whatsappCountryCode,
      whatsappNumber,
      email,
      password,
      keralaDistrict,
      proceedWithMembershipFee,
      message,
    } = req.body;

    console.log('\n📝 Extracted form fields:');
    console.log('  fullName:', fullName);
    console.log('  gender:', gender);
    console.log('  ageCategory:', ageCategory);
    console.log('  bloodGroup:', bloodGroup);
    console.log('  varaWhatsappGroup:', varaWhatsappGroup);
    console.log('  companyName:', companyName);
    console.log('  jobTitle:', jobTitle);
    console.log('  visaStatus:', visaStatus);
    console.log('  yearsInUAE:', yearsInUAE);
    console.log('  monthsInUAE:', monthsInUAE);
    console.log('  totalIndustryExperience:', totalIndustryExperience);
    console.log('  primaryAreaOfWork:', primaryAreaOfWork);
    console.log('  skillsets:', skillsets);
    console.log('  contactNumber:', contactNumber);
    console.log('  whatsappNumber:', whatsappNumber);
    console.log('  email:', email);
    console.log('  country:', country);
    console.log('  emirate:', emirate);
    console.log('  message:', message);

    // Validate required fields
    if (!email || !password || !fullName) {
      console.log('Validation failed:', { email, password: !!password, fullName });
      res.status(400).json({
        success: false,
        message: 'Email, password and full name are required',
      });
      return;
    }

    // Check if user already exists
    const { data: existingUser, error: existError } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (existError && existError.code !== 'PGRST116') {
      console.error('Error checking existing user:', existError);
    }

    if (existingUser) {
      res.status(409).json({
        success: false,
        message: 'User with this email already exists',
      });
      return;
    }

    // 1️⃣ CREATE USER IN SUPABASE AUTH FIRST
    console.log('Creating Supabase Auth user for:', email);
    const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email
    });

    if (authError) {
      console.error('❌ Auth user creation failed:', authError);
      res.status(500).json({
        success: false,
        message: 'Failed to create authentication user',
        error: authError.message,
      });
      return;
    }

    console.log('✅ Supabase Auth user created:', authUser.user.id);

    // Hash password for custom users table (backup)
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log('✅ Password hashed for custom users table');

    // Handle file uploads
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    let profilePhotoUrl: string | undefined;

    if (files?.profilePhoto) {
      profilePhotoUrl = await uploadToSupabase(
        files.profilePhoto[0],
        'profiles',
        email
      );
    }

    // Parse JSON strings back to arrays
    console.log('\n🔄 Parsing JSON fields:');
    console.log('  skillsets (raw):', skillsets);
    const parsedSkillsets = typeof skillsets === 'string' ? JSON.parse(skillsets || '[]') : skillsets || [];
    console.log('  skillsets (parsed):', parsedSkillsets);
    
    console.log('  volunteeringAreas (raw):', volunteeringAreas);
    const parsedVolunteeringAreas = typeof volunteeringAreas === 'string' ? JSON.parse(volunteeringAreas || '[]') : volunteeringAreas || [];
    console.log('  volunteeringAreas (parsed):', parsedVolunteeringAreas);

    // 2️⃣ CREATE USER IN CUSTOM USERS TABLE & LINK TO AUTH USER
    const phoneNumber = `${countryCode || '+971'}${contactNumber || ''}`.trim();
    
    console.log('\n👤 Creating custom user profile for auth user:', authUser.user.id);

    const { data: newUser, error: insertError } = await supabaseAdmin
      .from('users')
      .insert([
        {
          id: authUser.user.id, // 🔑 Link to Supabase Auth user
          name: fullName,
          email,
          password_hash: hashedPassword,
          phone: phoneNumber || null,
          role: 'user',
          is_verified: false, // ⏳ Pending admin approval
          is_active: true,
        },
      ])
      .select('id, name, email, phone, role, created_at')
      .single();

    if (insertError) {
      console.error('❌ Custom user insert failed:', insertError);
      console.error('Error details:', {
        message: insertError.message,
        code: insertError.code,
        details: insertError.details,
      });
      
      // Clean up: delete the auth user if custom table insert fails
      console.log('Cleaning up: Deleting auth user due to insert failure...');
      await supabaseAdmin.auth.admin.deleteUser(authUser.user.id).catch(err => {
        console.error('⚠️ Failed to clean up auth user:', err);
      });

      res.status(500).json({
        success: false,
        message: 'Failed to create user profile',
        error: insertError.message,
        details: insertError.details,
      });
      return;
    }

    console.log('✅ Custom user profile created:', newUser.id);

    // Create membership application
    console.log('Creating membership application for user:', newUser.id);
    console.log('📝 Application data being saved:', {
      full_name: fullName,
      email,
      gender,
      age_category: ageCategory,
      blood_group: bloodGroup,
      vara_whatsapp_group: varaWhatsappGroup,
      company_name: companyName,
      job_title: jobTitle,
      visa_status: visaStatus,
      years_in_uae: yearsInUAE,
      months_in_uae: monthsInUAE,
      total_industry_experience: totalIndustryExperience,
      primary_area_of_work: primaryAreaOfWork,
      skillsets: parsedSkillsets,
      other_skill: otherSkill,
      portfolio_link: portfolioLink,
      interested_in_volunteering: interestedInVolunteering,
      volunteering_areas: parsedVolunteeringAreas,
      country,
      emirate,
      area_name: areaName,
      country_code: countryCode,
      contact_number: contactNumber,
      whatsapp_country_code: whatsappCountryCode,
      whatsapp_number: whatsappNumber,
      kerala_district: keralaDistrict,
      proceed_with_membership_fee: proceedWithMembershipFee,
      message,
      status: 'pending',
    });
    
    const { error: applicationError } = await supabaseAdmin
      .from('membership_applications')
      .insert([
        {
          user_id: newUser.id,
          full_name: fullName,
          email,
          gender,
          age_category: ageCategory,
          blood_group: bloodGroup,
          vara_whatsapp_group: varaWhatsappGroup,
          company_name: companyName,
          job_title: jobTitle,
          visa_status: visaStatus,
          years_in_uae: yearsInUAE ? parseInt(String(yearsInUAE), 10) : 0,
          months_in_uae: monthsInUAE ? parseInt(String(monthsInUAE), 10) : 0,
          total_industry_experience: totalIndustryExperience,
          primary_area_of_work: primaryAreaOfWork,
          skillsets: parsedSkillsets,
          other_skill: otherSkill,
          portfolio_link: portfolioLink,
          interested_in_volunteering: interestedInVolunteering === 'Yes' || interestedInVolunteering === true,
          volunteering_areas: parsedVolunteeringAreas,
          country: country || 'UAE',
          emirate,
          area_name: areaName,
          country_code: countryCode || '+971',
          contact_number: contactNumber,
          whatsapp_country_code: whatsappCountryCode || '+971',
          whatsapp_number: whatsappNumber,
          kerala_district: keralaDistrict,
          proceed_with_membership_fee: proceedWithMembershipFee === 'Yes' || proceedWithMembershipFee === true,
          message,
          status: 'pending',
        },
      ]);

    console.log('\n📋 Membership Application Insert Details:');
    const appData = {
      user_id: newUser.id,
      full_name: fullName,
      email,
      gender,
      age_category: ageCategory,
      blood_group: bloodGroup,
      vara_whatsapp_group: varaWhatsappGroup,
      company_name: companyName,
      job_title: jobTitle,
      visa_status: visaStatus,
      years_in_uae: yearsInUAE ? parseInt(String(yearsInUAE), 10) : 0,
      months_in_uae: monthsInUAE ? parseInt(String(monthsInUAE), 10) : 0,
      total_industry_experience: totalIndustryExperience,
      primary_area_of_work: primaryAreaOfWork,
      skillsets: parsedSkillsets,
      other_skill: otherSkill,
      portfolio_link: portfolioLink,
      interested_in_volunteering: interestedInVolunteering === 'Yes' || interestedInVolunteering === true,
      volunteering_areas: parsedVolunteeringAreas,
      country: country || 'UAE',
      emirate,
      area_name: areaName,
      country_code: countryCode || '+971',
      contact_number: contactNumber,
      whatsapp_country_code: whatsappCountryCode || '+971',
      whatsapp_number: whatsappNumber,
      kerala_district: keralaDistrict,
      proceed_with_membership_fee: proceedWithMembershipFee === 'Yes' || proceedWithMembershipFee === true,
      message,
      status: 'pending',
    };
    console.log(JSON.stringify(appData, null, 2));

    if (applicationError) {
      console.error('\n❌ Application insert FAILED!');
      console.error('Error code:', applicationError.code);
      console.error('Error message:', applicationError.message);
      console.error('Error details:', applicationError.details);
      console.error('Error hint:', applicationError.hint);
      // Don't fail the registration, just log the error
      console.log('⚠️ Continuing despite application error...');
    } else {
      console.log('\n✅ Membership application created successfully');
      // Verify the data was saved
      const { data: savedApp, error: verifyError } = await supabaseAdmin
        .from('membership_applications')
        .select('*')
        .eq('user_id', newUser.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      
      if (verifyError) {
        console.error('❌ Failed to verify saved application:', verifyError);
      } else if (savedApp) {
        console.log('✅ Verified saved application - data exists in database');
        console.log('  Full Name:', savedApp.full_name);
        console.log('  Email:', savedApp.email);
        console.log('  Gender:', savedApp.gender);
        console.log('  Company:', savedApp.company_name);
        console.log('  Job Title:', savedApp.job_title);
      } else {
        console.log('❌ Application inserted but not found on verification!');
      }
    }

    // Generate JWT token
    const token = generateToken({
      userId: newUser.id,
      email: newUser.email,
    });

    const response: AuthResponse = {
      success: true,
      message: '✅ Registration successful! Your account is pending admin approval. You will be able to login once approved.',
      data: {
        user: newUser,
        token,
      },
    };

    console.log('\n✅ === REGISTRATION COMPLETE ===');
    console.log('Email:', email);
    res.status(201).json(response);
  } catch (error: any) {
    console.error('\n❌ === REGISTRATION FUNCTION ERROR ===');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    console.error('Full error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
      return;
    }

    const { email, password }: LoginRequest = req.body;

    // Find user by email
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !user) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
      return;
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
      return;
    }

    // Check if user is approved by admin
    if (!user.is_verified) {
      console.log(`⏳ Login attempt by unapproved user: ${email}`);
      res.status(403).json({
        success: false,
        message: '⏳ Your account is pending admin approval. Please contact the administrator.',
      });
      return;
    }

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
    });

    // Remove password from response
    const { password_hash: _, ...userWithoutPassword } = user;

    // Determine redirect URL based on role
    let redirectUrl = '/user-dashboard';
    if (user.role === 'admin' || user.role === 'superadmin') {
      redirectUrl = '/admin-dashboard';
      console.log(`✅ Admin/SuperAdmin login: ${email} → ${redirectUrl}`);
    } else {
      console.log(`✅ User login: ${email} → ${redirectUrl}`);
    }

    const response: AuthResponse & { redirectUrl: string } = {
      success: true,
      message: 'Login successful',
      data: {
        user: userWithoutPassword,
        token,
      },
      redirectUrl,
    };

    res.status(200).json(response);
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

export const getProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('id, name, email, phone, role, linkedin_url, portfolio_link, behance_url, dribbble_url, instagram_handle, portfolio_pdf_url, image_gallery_url, is_verified, created_at')
      .eq('id', userId)
      .single();

    if (error || !user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

// Get all pending users (for admin approval)
export const getPendingUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    // Check if user is admin
    const { data: adminUser } = await supabaseAdmin
      .from('users')
      .select('role')
      .eq('id', userId)
      .single();

    if (!adminUser || (adminUser.role !== 'admin' && adminUser.role !== 'superadmin')) {
      res.status(403).json({
        success: false,
        message: 'Unauthorized - Admin access required',
      });
      return;
    }

    // Get all pending users (not verified)
    console.log('\n🔍 Fetching pending users from users table...');
    const { data: pendingUsersData, error: usersError } = await supabaseAdmin
      .from('users')
      .select('id, name, email, phone, role, is_verified, created_at')
      .eq('is_verified', false)
      .order('created_at', { ascending: false });

    if (usersError) {
      console.error('Error fetching pending users:', usersError);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch pending users',
        error: usersError.message,
      });
      return;
    }

    console.log('✅ Pending users fetched:', pendingUsersData?.length || 0);

    // For each pending user, get their membership applications
    const pendingUsers = await Promise.all(
      (pendingUsersData || []).map(async (user) => {
        const { data: apps, error: appsError } = await supabaseAdmin
          .from('membership_applications')
          .select(`
            id,
            user_id,
            full_name,
            gender,
            age_category,
            blood_group,
            vara_whatsapp_group,
            company_name,
            job_title,
            visa_status,
            years_in_uae,
            months_in_uae,
            total_industry_experience,
            primary_area_of_work,
            skillsets,
            other_skill,
            portfolio_link,
            interested_in_volunteering,
            volunteering_areas,
            country,
            emirate,
            area_name,
            country_code,
            contact_number,
            whatsapp_country_code,
            whatsapp_number,
            kerala_district,
            proceed_with_membership_fee,
            message,
            status,
            created_at
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (appsError) {
          console.error(`Error fetching applications for user ${user.id}:`, appsError);
        }

        return {
          ...user,
          membership_applications: apps || [],
        };
      })
    );

    // Detailed logging of first user's data
    if (pendingUsers && pendingUsers.length > 0) {
      const firstUser = pendingUsers[0];
      console.log('\n📊 First pending user details:');
      console.log('User ID:', firstUser.id);
      console.log('Name:', firstUser.name);
      console.log('Email:', firstUser.email);
      console.log('Membership apps count:', firstUser.membership_applications?.length || 0);
      
      if (firstUser.membership_applications && firstUser.membership_applications.length > 0) {
        const app = firstUser.membership_applications[0];
        console.log('\n📋 First application data:');
        console.log('Full Name:', app.full_name);
        console.log('Gender:', app.gender);
        console.log('Age Category:', app.age_category);
        console.log('Blood Group:', app.blood_group);
        console.log('Company:', app.company_name);
        console.log('Job Title:', app.job_title);
        console.log('Visa Status:', app.visa_status);
        console.log('Years in UAE:', app.years_in_uae);
        console.log('Emirate:', app.emirate);
        console.log('Contact Number:', app.contact_number);
        console.log('WhatsApp Number:', app.whatsapp_number);
        console.log('Message:', app.message);
      }
    }

    res.status(200).json({
      success: true,
      data: pendingUsers,
      count: pendingUsers?.length || 0,
    });
  } catch (error: any) {
    console.error('Catch block error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

// Approve a user
export const approveUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { userId: userToApproveId } = req.params;

    // Check if user is admin
    const { data: adminUser } = await supabaseAdmin
      .from('users')
      .select('role')
      .eq('id', userId)
      .single();

    if (!adminUser || (adminUser.role !== 'admin' && adminUser.role !== 'superadmin')) {
      res.status(403).json({
        success: false,
        message: 'Unauthorized - Admin access required',
      });
      return;
    }

    // Get the membership application for this user
    console.log('\n🔍 Fetching membership application for user:', userToApproveId);
    const { data: membershipApps, error: appsFetchError } = await supabaseAdmin
      .from('membership_applications')
      .select(`
        id,
        user_id,
        full_name,
        email,
        gender,
        age_category,
        blood_group,
        vara_whatsapp_group,
        company_name,
        job_title,
        visa_status,
        years_in_uae,
        months_in_uae,
        total_industry_experience,
        primary_area_of_work,
        skillsets,
        other_skill,
        portfolio_link,
        interested_in_volunteering,
        volunteering_areas,
        country,
        emirate,
        area_name,
        country_code,
        contact_number,
        whatsapp_country_code,
        whatsapp_number,
        kerala_district,
        proceed_with_membership_fee,
        message,
        status,
        created_at
      `)
      .eq('user_id', userToApproveId)
      .order('created_at', { ascending: false })
      .limit(1);

    if (appsFetchError) {
      console.error('❌ Error fetching membership applications:', appsFetchError);
    }

    const membershipApp = membershipApps?.[0];

    if (membershipApp) {
      console.log('✅ Membership application found:');
      console.log('📋 Application data:', {
        full_name: membershipApp.full_name,
        company_name: membershipApp.company_name,
        job_title: membershipApp.job_title,
        contact_number: membershipApp.contact_number,
        emirate: membershipApp.emirate,
        status: membershipApp.status,
      });
    } else {
      console.log('⚠️ No membership application found for user:', userToApproveId);
      console.log('Proceeding with user approval anyway...');
    }

    // Approve the user in users table
    console.log('\n👤 Approving user in users table...');
    const { data: approvedUser, error: approveError } = await supabaseAdmin
      .from('users')
      .update({ is_verified: true, updated_at: new Date().toISOString() })
      .eq('id', userToApproveId)
      .select('id, name, email, role, is_verified')
      .single();

    if (approveError) {
      console.error('❌ Error approving user:', approveError);
      res.status(500).json({
        success: false,
        message: 'Failed to approve user',
        error: approveError.message,
      });
      return;
    }

    console.log('✅ User approved in users table:', approvedUser.email);

    // Update membership application status to approved (if found)
    if (membershipApp && membershipApp.id) {
      console.log('\n📝 Updating membership application status to approved...');
      const { error: updateAppError } = await supabaseAdmin
        .from('membership_applications')
        .update({ status: 'approved', updated_at: new Date().toISOString() })
        .eq('id', membershipApp.id);

      if (updateAppError) {
        console.error('⚠️ Error updating application status:', updateAppError);
      } else {
        console.log('✅ Application status updated to approved');
      }
    }

    // Generate a unique member_id (e.g., VARA-2026-001)
    const year = new Date().getFullYear();
    const randomNum = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
    const memberId = `VARA-${year}-${randomNum}`;

    console.log('\n👥 Creating member profile record with ID:', memberId);

    // Create member profile record with all details from membership application
    // If membership app exists, use its data; otherwise use basic info from users table
    const memberProfileData = {
      user_id: userToApproveId,
      member_id: memberId,
      full_name: membershipApp?.full_name || approvedUser.name || '',
      gender: membershipApp?.gender || 'Not Specified',
      age_category: membershipApp?.age_category || '',
      blood_group: membershipApp?.blood_group || '',
      vara_whatsapp_group: membershipApp?.vara_whatsapp_group === 'Yes' || membershipApp?.vara_whatsapp_group === true || false,
      company_name: membershipApp?.company_name || '',
      job_title: membershipApp?.job_title || '',
      visa_status: membershipApp?.visa_status || '',
      years_in_uae: membershipApp?.years_in_uae || 0,
      months_in_uae: membershipApp?.months_in_uae || 0,
      total_industry_experience: membershipApp?.total_industry_experience || '',
      primary_area_of_work: membershipApp?.primary_area_of_work || '',
      skillsets: Array.isArray(membershipApp?.skillsets) ? membershipApp.skillsets : membershipApp?.skillsets ? JSON.parse(membershipApp.skillsets) : [],
      other_skill: membershipApp?.other_skill || '',
      portfolio_link: membershipApp?.portfolio_link || '',
      interested_in_volunteering: membershipApp?.interested_in_volunteering || false,
      volunteering_areas: Array.isArray(membershipApp?.volunteering_areas) ? membershipApp.volunteering_areas : membershipApp?.volunteering_areas ? JSON.parse(membershipApp.volunteering_areas) : [],
      country: membershipApp?.country || 'UAE',
      emirate: membershipApp?.emirate || '',
      area_name: membershipApp?.area_name || '',
      country_code: membershipApp?.country_code || '+971',
      contact_number: membershipApp?.contact_number || '',
      whatsapp_country_code: membershipApp?.whatsapp_country_code || '+971',
      whatsapp_number: membershipApp?.whatsapp_number || '',
      kerala_district: membershipApp?.kerala_district || '',
      proceed_with_membership_fee: membershipApp?.proceed_with_membership_fee === 'Yes' || membershipApp?.proceed_with_membership_fee === true || false,
      message: membershipApp?.message || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    console.log('📋 Member profile data to insert:');
    console.log(JSON.stringify(memberProfileData, null, 2));

    const { error: memberCreateError, data: createdProfile } = await supabaseAdmin
      .from('member_profiles')
      .insert([memberProfileData])
      .select('id, member_id, full_name, company_name, job_title');

    if (memberCreateError) {
      console.error('❌ Error creating member profile:', memberCreateError);
      console.error('  Code:', memberCreateError.code);
      console.error('  Message:', memberCreateError.message);
      console.error('  Details:', memberCreateError.details);
      // Log but don't fail - user is already approved in users table
      console.log('⚠️ Member profile creation failed, but user was approved for login');
    } else if (createdProfile && createdProfile.length > 0) {
      console.log('✅ Member profile created successfully:');
      console.log('  Member ID:', createdProfile[0]?.member_id);
      console.log('  Full Name:', createdProfile[0]?.full_name);
      console.log('  Company:', createdProfile[0]?.company_name);
      console.log('  Job Title:', createdProfile[0]?.job_title);
      console.log('\n📊 ✅ Member data now available in member_profiles table and will show in Member Details');
    }

    console.log(`✅ User approved: ${approvedUser.email} (ID: ${approvedUser.id})`);

    res.status(200).json({
      success: true,
      message: `✅ User ${approvedUser.email} has been approved and can now login`,
      data: approvedUser,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

// Reject a user (delete them)
export const rejectUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { userId: userToRejectId } = req.params;

    // Check if user is admin
    const { data: adminUser } = await supabaseAdmin
      .from('users')
      .select('role')
      .eq('id', userId)
      .single();

    if (!adminUser || (adminUser.role !== 'admin' && adminUser.role !== 'superadmin')) {
      res.status(403).json({
        success: false,
        message: 'Unauthorized - Admin access required',
      });
      return;
    }

    // Get user email before deleting
    const { data: userToDelete } = await supabaseAdmin
      .from('users')
      .select('email, id')
      .eq('id', userToRejectId)
      .single();

    // Delete from custom users table
    const { error: deleteError } = await supabaseAdmin
      .from('users')
      .delete()
      .eq('id', userToRejectId);

    if (deleteError) {
      console.error('Error rejecting user:', deleteError);
      res.status(500).json({
        success: false,
        message: 'Failed to reject user',
        error: deleteError.message,
      });
      return;
    }

    // Delete from Supabase Auth
    await supabaseAdmin.auth.admin.deleteUser(userToRejectId).catch(err => {
      console.error('Could not delete auth user:', err);
    });

    console.log(`❌ User rejected: ${userToDelete?.email} (ID: ${userToDelete?.id})`);

    res.status(200).json({
      success: true,
      message: `❌ User ${userToDelete?.email} has been rejected and deleted`,
      data: { deletedUserId: userToRejectId },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};
