import bcrypt from 'bcryptjs';
import { initSchema, query, queryOne } from './db.js';

let seedPromise: Promise<void> | null = null;

export function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function runSeed(): Promise<void> {
  await initSchema();

  // 1. Seed default admin
  const adminCount = await queryOne<{ count: string }>('SELECT COUNT(*) as count FROM admins');
  if (Number(adminCount?.count || 0) === 0) {
    const defaultEmail = process.env.ADMIN_EMAIL || 'admin@vortexdance.in';
    const defaultPassword = process.env.ADMIN_PASSWORD || 'VortexAdmin@2026';
    const hash = bcrypt.hashSync(defaultPassword, 10);
    await query(
      'INSERT INTO admins (email, password_hash, name) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING',
      [defaultEmail, hash, 'Academy Director']
    );
  }

  // 2. Seed site settings
  const defaultSettings: Record<string, string> = {
    academy_name: 'Vortex Dance Academy',
    academy_short: 'VORTEX',
    tagline: 'Move With Passion. Dance With Purpose.',
    hero_headline: 'MOVE WITH PASSION. DANCE WITH PURPOSE.',
    hero_subheadline:
      'Discover your potential, express yourself and become part of a community that lives and breathes dance.',
    hero_image: '/images/hero-dance.jpg',
    hero_video_url: '',
    about_title: 'Where Rhythm Meets Precision & Artistry',
    about_story:
      'Founded in 2016, Vortex Dance Academy began as an intimate movement lab for passionate street and contemporary artists. Today, we are a premier multi-discipline dance conservatory nurturing beginners, competitive crews, kids, and performing artists in a world-class studio environment.',
    about_mission:
      'To empower every student—from first-time movers to stage professionals—with technical mastery, creative confidence, and a supportive artistic community.',
    about_vision:
      'To set the benchmark for contemporary dance education by blending disciplined technique, global choreography trends, and unforgettable live performance experiences.',
    about_philosophy:
      'We believe great dancers are built through equal parts discipline and joy. Every class balances foundational body mechanics, musicality, freestyle expression, and stage presence.',
    about_achievements:
      '3x National Hip-Hop Championship Finalists • Official Choreography Partners for 40+ Live Stage Productions • Over 1,200+ Students Trained Across 8 Disciplines.',
    about_image: '/images/about-studio.jpg',
    stats: JSON.stringify([
      { label: 'Active Students (Sample)', value: 850, suffix: '+' },
      { label: 'Certified Choreographers (Sample)', value: 14, suffix: '' },
      { label: 'Stage Productions (Sample)', value: 120, suffix: '+' },
      { label: 'Years of Excellence (Sample)', value: 10, suffix: '+' },
    ]),
    contact_address: '3rd Floor, Kinetic Hub, 100 Feet Road, Indiranagar, Bengaluru 560038',
    contact_phone: '+91 98765 43210',
    contact_email: 'admissions@vortexdance.in',
    whatsapp_number: '919876543210',
    opening_hours: 'Mon – Sat: 6:30 AM – 9:30 PM | Sun: 8:00 AM – 6:00 PM',
    google_maps_embed:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3887.985413283106!2d77.63839957507645!3d12.97278698734274!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae16a418770391%3A0xb50f46b826501036!2s100%20Feet%20Rd%2C%20Indiranagar%2C%20Bengaluru%2C%20Karnataka!5e0!3m2!1sen!2sin!3v1700000000000!5m2!1sen!2sin',
    instagram_url: 'https://instagram.com/vortexdanceacademy',
    facebook_url: 'https://facebook.com/vortexdanceacademy',
    instagram_handle: '@vortexdanceacademy',
    ai_assistant_enabled: 'true',
    ai_assistant_greeting:
      "Hey there! I'm the Vortex Studio Assistant. Ask me about our 8 dance styles, fees, batch timings, instructors, or book a free trial class right here!",
    telegram_bot_token: '',
    telegram_chat_id: '',
    gemini_api_key: '',
    accent_color: 'purple',
  };

  for (const [key, value] of Object.entries(defaultSettings)) {
    await query(
      'INSERT INTO site_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING',
      [key, value]
    );
  }

  // 3. Seed 8 Dance Classes
  const classCount = await queryOne<{ count: string }>('SELECT COUNT(*) as count FROM dance_classes');
  if (Number(classCount?.count || 0) === 0) {
    const classes = [
      {
        title: 'Hip-Hop',
        slug: 'hip-hop',
        short_description:
          'High-energy urban grooves, popping, locking, and choreography built on sharp musicality and street attitude.',
        full_description:
          'Master foundational grooves, isolations, footwork, and dynamic choreography. Ideal for dancers looking to build stage swagger, stamina, and freestyle confidence.',
        image_url: '/images/class-hiphop.jpg',
        level: 'Beginner to Pro',
        age_group: '10+ Years & Adults',
        duration: '60 mins',
        monthly_fee: '₹2,800 / month',
        featured: 1,
        sort_order: 1,
      },
      {
        title: 'Contemporary',
        slug: 'contemporary',
        short_description:
          'Fluid floorwork, expressive storytelling, breath-driven movement, and athletic contemporary technique.',
        full_description:
          'Explore release technique, spirals, inversions, and emotional storytelling. Designed to expand flexibility, core control, and artistic depth.',
        image_url: '/images/class-contemporary.jpg',
        level: 'Beginner & Intermediate',
        age_group: '12+ Years & Adults',
        duration: '75 mins',
        monthly_fee: '₹3,000 / month',
        featured: 1,
        sort_order: 2,
      },
      {
        title: 'Bollywood',
        slug: 'bollywood',
        short_description:
          'Explosive commercial choreography blending Indian rhythms, expressive abhinaya, and modern street grooves.',
        full_description:
          'High-voltage choreography set to chart-topping Bollywood tracks. Focuses on facial expressions, energetic transitions, and camera-ready performance.',
        image_url: '/images/class-bollywood.jpg',
        level: 'All Levels',
        age_group: '8+ Years & Adults',
        duration: '60 mins',
        monthly_fee: '₹2,500 / month',
        featured: 1,
        sort_order: 3,
      },
      {
        title: 'Freestyle',
        slug: 'freestyle',
        short_description:
          'Unlock your personal movement vocabulary through improvisation, cypher culture, and cross-genre fusion.',
        full_description:
          'Break away from set routines and learn how to react to any beat on the spot. Covers textures, levels, musical phrasing, and battle readiness.',
        image_url: '/images/hero-dance.jpg',
        level: 'Intermediate',
        age_group: '13+ Years & Adults',
        duration: '60 mins',
        monthly_fee: '₹2,800 / month',
        featured: 1,
        sort_order: 4,
      },
      {
        title: 'Classical Dance',
        slug: 'classical-dance',
        short_description:
          'Rooted in grace, precision footwork, rhythmic tatkar, mudras, and timeless storytelling traditions.',
        full_description:
          'Structured training in Bharatanatyam and Kathak fundamentals—building posture, rhythm mastery, and expressive classical repertoire.',
        image_url: '/images/class-classical.jpg',
        level: 'Beginner to Advanced',
        age_group: '6+ Years & Adults',
        duration: '75 mins',
        monthly_fee: '₹2,600 / month',
        featured: 1,
        sort_order: 5,
      },
      {
        title: 'Kids Dance Classes',
        slug: 'kids-dance-classes',
        short_description:
          'Fun, confidence-building rhythm, coordination, and foundational choreography tailored for young movers.',
        full_description:
          'A joyful, structured space where kids develop posture, rhythm, teamwork, and stage confidence through age-appropriate Hip-Hop and Bollywood.',
        image_url: '/images/class-kids.jpg',
        level: 'Beginner',
        age_group: '4 – 11 Years',
        duration: '50 mins',
        monthly_fee: '₹2,200 / month',
        featured: 1,
        sort_order: 6,
      },
      {
        title: 'Wedding Choreography',
        slug: 'wedding-choreography',
        short_description:
          'Custom sangeet, couple first-dance, and family group routines designed for unforgettable celebrations.',
        full_description:
          'Tailored private and group rehearsals for couples, friends, and families—complete with song mixing, easy-to-learn steps, and stage blocking.',
        image_url: '/images/class-bollywood.jpg',
        level: 'Custom / All Levels',
        age_group: 'All Ages',
        duration: '60 mins (Custom)',
        monthly_fee: 'Custom Packages',
        featured: 1,
        sort_order: 7,
      },
      {
        title: 'Zumba / Fitness Dance',
        slug: 'zumba-fitness-dance',
        short_description:
          'High-calorie-burn Latin and global dance workouts that feel like a party while sculpting endurance.',
        full_description:
          'Non-stop cardio choreography combining Salsa, Reggaeton, and Bhangra-inspired intervals to boost stamina, mood, and full-body fitness.',
        image_url: '/images/class-zumba.jpg',
        level: 'All Levels',
        age_group: '16+ Years',
        duration: '55 mins',
        monthly_fee: '₹2,400 / month',
        featured: 1,
        sort_order: 8,
      },
    ];

    for (const c of classes) {
      await query(
        `INSERT INTO dance_classes (title, slug, short_description, full_description, image_url, level, age_group, duration, monthly_fee, featured, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) ON CONFLICT (slug) DO NOTHING`,
        [c.title, c.slug, c.short_description, c.full_description, c.image_url, c.level, c.age_group, c.duration, c.monthly_fee, c.featured, c.sort_order]
      );
    }
  }

  // 4. Seed Instructors
  const instCount = await queryOne<{ count: string }>('SELECT COUNT(*) as count FROM instructors');
  if (Number(instCount?.count || 0) === 0) {
    const instructors = [
      {
        name: 'Aarav Mehta',
        specialisation: 'Hip-Hop & Freestyle',
        experience: '11+ Years Experience',
        bio: 'National Hip-Hop finalist and commercial choreographer who has trained over 500+ street dancers and directed festival crew showcases.',
        image_url: '/images/class-hiphop.jpg',
        instagram_url: 'https://instagram.com',
        sort_order: 1,
      },
      {
        name: 'Naina Kapoor',
        specialisation: 'Contemporary & Floorwork',
        experience: '9+ Years Experience',
        bio: 'Conservatory-trained contemporary artist known for athletic floorwork, fluid musicality, and evocative stage choreography.',
        image_url: '/images/class-contemporary.jpg',
        instagram_url: 'https://instagram.com',
        sort_order: 2,
      },
      {
        name: 'Rohan Malhotra',
        specialisation: 'Bollywood & Wedding Choreography',
        experience: '10+ Years Experience',
        bio: 'High-energy commercial choreographer specializing in cinematic Bollywood routines, sangeet productions, and camera-ready stagecraft.',
        image_url: '/images/class-bollywood.jpg',
        instagram_url: 'https://instagram.com',
        sort_order: 3,
      },
      {
        name: 'Meera Iyer',
        specialisation: 'Classical Dance & Kids Foundation',
        experience: '14+ Years Experience',
        bio: 'Senior classical exponent blending traditional Bharatanatyam & Kathak discipline with engaging pedagogy for young learners.',
        image_url: '/images/class-classical.jpg',
        instagram_url: 'https://instagram.com',
        sort_order: 4,
      },
    ];
    for (const inst of instructors) {
      await query(
        `INSERT INTO instructors (name, specialisation, experience, bio, image_url, instagram_url, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [inst.name, inst.specialisation, inst.experience, inst.bio, inst.image_url, inst.instagram_url, inst.sort_order]
      );
    }
  }

  // 5. Seed Timetable Batches
  const batchCount = await queryOne<{ count: string }>('SELECT COUNT(*) as count FROM timetable_batches');
  if (Number(batchCount?.count || 0) === 0) {
    const batches = [
      ['Hip-Hop', 'Mon / Wed / Fri', '6:30 PM – 7:30 PM', 'Aarav Mehta', '12+ Years', 6, 18, 'Beginner & Intermediate'],
      ['Contemporary', 'Tue / Thu / Sat', '7:00 PM – 8:15 PM', 'Naina Kapoor', '14+ Years', 4, 15, 'All Levels'],
      ['Bollywood', 'Tue / Thu / Sat', '6:00 PM – 7:00 PM', 'Rohan Malhotra', '10+ Years & Adults', 8, 20, 'All Levels'],
      ['Freestyle', 'Mon / Wed / Fri', '7:45 PM – 8:45 PM', 'Aarav Mehta', '15+ Years', 5, 16, 'Intermediate'],
      ['Classical Dance', 'Sat / Sun', '9:30 AM – 10:45 AM', 'Meera Iyer', '6+ Years & Adults', 7, 15, 'Beginner to Advanced'],
      ['Kids Dance Classes', 'Tue / Thu / Sat', '4:30 PM – 5:20 PM', 'Meera Iyer', '4 – 11 Years', 5, 16, 'Beginner'],
      ['Zumba / Fitness Dance', 'Mon – Fri', '7:00 AM – 7:55 AM', 'Rohan Malhotra', '16+ Years', 9, 22, 'All Levels'],
      ['Wedding Choreography', 'By Appointment', 'Flexible Studio Slots', 'Rohan Malhotra', 'All Ages', 3, 6, 'Custom Private'],
    ];
    for (const b of batches) {
      await query(
        `INSERT INTO timetable_batches (dance_style, days, timings, instructor_name, age_group, available_slots, total_slots, level)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        b
      );
    }
  }

  // 6. Seed Gallery
  const galCount = await queryOne<{ count: string }>('SELECT COUNT(*) as count FROM gallery_items');
  if (Number(galCount?.count || 0) === 0) {
    const items = [
      ['Annual Showcase Finale', 'Performances', '/images/hero-dance.jpg', 'Full-company contemporary & urban fusion finale under stage lights.', 1, 1],
      ['Street Cypher Lab', 'Studio Sessions', '/images/class-hiphop.jpg', 'Friday night Hip-Hop freestyle intensive in Studio A.', 1, 2],
      ['National Stage Qualifiers', 'Competitions', '/images/class-contemporary.jpg', 'Contemporary duet earning top honors at the National Dance Fest.', 1, 3],
      ['Sangeet & Festive Gala', 'Events', '/images/class-bollywood.jpg', 'High-voltage Bollywood showcase with 30+ performers.', 0, 4],
      ['Junior Crew Spotlight', 'Student Performances', '/images/class-kids.jpg', 'Our Kids Batch shining on stage at the Winter Recital.', 0, 5],
      ['Classical Arangetram Prep', 'Studio Sessions', '/images/class-classical.jpg', 'Focused mudra and rhythm refinement in our mirrored studio.', 0, 6],
      ['Morning Sweat & Rhythm', 'Studio Sessions', '/images/class-zumba.jpg', '7 AM Zumba & Fitness Dance community energy.', 0, 7],
      ['Main Studio Floor', 'Events', '/images/about-studio.jpg', 'Sprung hardwood floors and acoustic lighting at Vortex.', 0, 8],
    ];
    for (const g of items) {
      await query(
        `INSERT INTO gallery_items (title, category, image_url, caption, featured, sort_order) VALUES ($1, $2, $3, $4, $5, $6)`,
        g
      );
    }
  }

  // 7. Seed Testimonials
  const testCount = await queryOne<{ count: string }>('SELECT COUNT(*) as count FROM testimonials');
  if (Number(testCount?.count || 0) === 0) {
    const testimonials = [
      [
        'Ananya Sharma',
        'Student — Contemporary & Hip-Hop',
        5,
        'Joining Vortex completely transformed my confidence. The instructors break down complex choreography with patience while pushing you to perform like a pro.',
        1,
      ],
      [
        'Vikram & Priya Nair',
        'Parents — Kids Dance Batch',
        5,
        'Our 8-year-old counts down the hours to every Saturday class. The studio is spotless, safe, and the energy is unmatched.',
        1,
      ],
      [
        'Siddharth Rao',
        'Client — Wedding Choreography',
        5,
        'Rohan choreographed our entire sangeet in just 10 days—even our non-dancer relatives looked incredible on stage!',
        1,
      ],
    ];
    for (const t of testimonials) {
      await query(
        `INSERT INTO testimonials (name, role, rating, quote, is_sample) VALUES ($1, $2, $3, $4, $5)`,
        t
      );
    }
  }

  // 8. Seed FAQs
  const faqCount = await queryOne<{ count: string }>('SELECT COUNT(*) as count FROM faqs');
  if (Number(faqCount?.count || 0) === 0) {
    const faqs = [
      [
        'Can complete beginners join without prior dance experience?',
        'Absolutely! Over 60% of our students start with zero prior training. Our beginner batches focus on rhythm, basic grooves, and comfort before building into choreography.',
        1,
      ],
      [
        'How does the Free Trial Class work?',
        'Simply submit the trial booking form on our website or message us on WhatsApp. You can attend one full session in your chosen style completely free before enrolling.',
        2,
      ],
      [
        'What should I wear and bring to my first class?',
        'Wear comfortable, breathable athletic clothing and clean indoor sneakers (for Hip-Hop, Bollywood, Zumba) or bare feet/socks (for Contemporary & Classical). Bring a water bottle!',
        3,
      ],
      [
        'Do you offer custom Wedding Choreography packages?',
        'Yes! We offer flexible studio and at-home choreography packages for couples, bridesmaids, groomsmen, and full family sangeet productions.',
        4,
      ],
      [
        'Are there separate batches for kids and adults?',
        'Yes, our Kids Dance Classes (ages 4–11) run in dedicated age-appropriate batches with specialized instructors, separate from teen and adult batches.',
        5,
      ],
    ];
    for (const f of faqs) {
      await query(`INSERT INTO faqs (question, answer, sort_order) VALUES ($1, $2, $3)`, f);
    }
  }

  // 9. Seed sample enquiry
  const enqCount = await queryOne<{ count: string }>('SELECT COUNT(*) as count FROM enquiries');
  if (Number(enqCount?.count || 0) === 0) {
    await query(
      `INSERT INTO enquiries (student_name, parent_name, phone, email, preferred_style, age_group, preferred_batch, message, source, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        'Riya Verma (Sample)',
        'Kavita Verma',
        '+91 98111 22334',
        'kavita.sample@example.com',
        'Kids Dance Classes',
        '4 – 11 Years',
        'Tue / Thu / Sat • 4:30 PM – 5:20 PM',
        'Looking for a weekend/evening trial class for my 7-year-old daughter.',
        'Trial Form',
        'New',
      ]
    );
  }
}
