import bcrypt from 'bcryptjs';
import { db, initSchema } from './db.js';

export function seedDatabase() {
  initSchema();

  // 1. Seed default admin (credentials stored securely, not exposed on public site)
  const adminCount = db.prepare('SELECT COUNT(*) as count FROM admins').get() as { count: number };
  if (adminCount.count === 0) {
    const defaultEmail = process.env.ADMIN_EMAIL || 'admin@vortexdance.in';
    const defaultPassword = process.env.ADMIN_PASSWORD || 'VortexAdmin@2026';
    const hash = bcrypt.hashSync(defaultPassword, 10);
    db.prepare('INSERT INTO admins (email, password_hash, name) VALUES (?, ?, ?)').run(
      defaultEmail,
      hash,
      'Academy Director'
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

  const insertSetting = db.prepare('INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)');
  for (const [key, value] of Object.entries(defaultSettings)) {
    insertSetting.run(key, value);
  }

  // 3. Seed 8 Dance Classes
  const classCount = db.prepare('SELECT COUNT(*) as count FROM dance_classes').get() as { count: number };
  if (classCount.count === 0) {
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

    const stmt = db.prepare(`
      INSERT INTO dance_classes (title, slug, short_description, full_description, image_url, level, age_group, duration, monthly_fee, featured, sort_order)
      VALUES (@title, @slug, @short_description, @full_description, @image_url, @level, @age_group, @duration, @monthly_fee, @featured, @sort_order)
    `);
    for (const c of classes) stmt.run(c);
  }

  // 4. Seed Instructors
  const instCount = db.prepare('SELECT COUNT(*) as count FROM instructors').get() as { count: number };
  if (instCount.count === 0) {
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
    const stmt = db.prepare(`
      INSERT INTO instructors (name, specialisation, experience, bio, image_url, instagram_url, sort_order)
      VALUES (@name, @specialisation, @experience, @bio, @image_url, @instagram_url, @sort_order)
    `);
    for (const inst of instructors) stmt.run(inst);
  }

  // 5. Seed Timetable Batches
  const batchCount = db.prepare('SELECT COUNT(*) as count FROM timetable_batches').get() as { count: number };
  if (batchCount.count === 0) {
    const batches = [
      {
        dance_style: 'Hip-Hop',
        days: 'Mon / Wed / Fri',
        timings: '6:30 PM – 7:30 PM',
        instructor_name: 'Aarav Mehta',
        age_group: '12+ Years',
        available_slots: 6,
        total_slots: 18,
        level: 'Beginner & Intermediate',
      },
      {
        dance_style: 'Contemporary',
        days: 'Tue / Thu / Sat',
        timings: '7:00 PM – 8:15 PM',
        instructor_name: 'Naina Kapoor',
        age_group: '14+ Years',
        available_slots: 4,
        total_slots: 15,
        level: 'All Levels',
      },
      {
        dance_style: 'Bollywood',
        days: 'Tue / Thu / Sat',
        timings: '6:00 PM – 7:00 PM',
        instructor_name: 'Rohan Malhotra',
        age_group: '10+ Years & Adults',
        available_slots: 8,
        total_slots: 20,
        level: 'All Levels',
      },
      {
        dance_style: 'Freestyle',
        days: 'Mon / Wed / Fri',
        timings: '7:45 PM – 8:45 PM',
        instructor_name: 'Aarav Mehta',
        age_group: '15+ Years',
        available_slots: 5,
        total_slots: 16,
        level: 'Intermediate',
      },
      {
        dance_style: 'Classical Dance',
        days: 'Sat / Sun',
        timings: '9:30 AM – 10:45 AM',
        instructor_name: 'Meera Iyer',
        age_group: '6+ Years & Adults',
        available_slots: 7,
        total_slots: 15,
        level: 'Beginner to Advanced',
      },
      {
        dance_style: 'Kids Dance Classes',
        days: 'Tue / Thu / Sat',
        timings: '4:30 PM – 5:20 PM',
        instructor_name: 'Meera Iyer',
        age_group: '4 – 11 Years',
        available_slots: 5,
        total_slots: 16,
        level: 'Beginner',
      },
      {
        dance_style: 'Zumba / Fitness Dance',
        days: 'Mon – Fri',
        timings: '7:00 AM – 7:55 AM',
        instructor_name: 'Rohan Malhotra',
        age_group: '16+ Years',
        available_slots: 9,
        total_slots: 22,
        level: 'All Levels',
      },
      {
        dance_style: 'Wedding Choreography',
        days: 'By Appointment',
        timings: 'Flexible Studio Slots',
        instructor_name: 'Rohan Malhotra',
        age_group: 'All Ages',
        available_slots: 3,
        total_slots: 6,
        level: 'Custom Private',
      },
    ];
    const stmt = db.prepare(`
      INSERT INTO timetable_batches (dance_style, days, timings, instructor_name, age_group, available_slots, total_slots, level)
      VALUES (@dance_style, @days, @timings, @instructor_name, @age_group, @available_slots, @total_slots, @level)
    `);
    for (const b of batches) stmt.run(b);
  }

  // 6. Seed Gallery
  const galCount = db.prepare('SELECT COUNT(*) as count FROM gallery_items').get() as { count: number };
  if (galCount.count === 0) {
    const items = [
      {
        title: 'Annual Showcase Finale',
        category: 'Performances',
        image_url: '/images/hero-dance.jpg',
        caption: 'Full-company contemporary & urban fusion finale under stage lights.',
        featured: 1,
        sort_order: 1,
      },
      {
        title: 'Street Cypher Lab',
        category: 'Studio Sessions',
        image_url: '/images/class-hiphop.jpg',
        caption: 'Friday night Hip-Hop freestyle intensive in Studio A.',
        featured: 1,
        sort_order: 2,
      },
      {
        title: 'National Stage Qualifiers',
        category: 'Competitions',
        image_url: '/images/class-contemporary.jpg',
        caption: 'Contemporary duet earning top honors at the National Dance Fest.',
        featured: 1,
        sort_order: 3,
      },
      {
        title: 'Sangeet & Festive Gala',
        category: 'Events',
        image_url: '/images/class-bollywood.jpg',
        caption: 'High-voltage Bollywood showcase with 30+ performers.',
        featured: 0,
        sort_order: 4,
      },
      {
        title: 'Junior Crew Spotlight',
        category: 'Student Performances',
        image_url: '/images/class-kids.jpg',
        caption: 'Our Kids Batch shining on stage at the Winter Recital.',
        featured: 0,
        sort_order: 5,
      },
      {
        title: 'Classical Arangetram Prep',
        category: 'Studio Sessions',
        image_url: '/images/class-classical.jpg',
        caption: 'Focused mudra and rhythm refinement in our mirrored studio.',
        featured: 0,
        sort_order: 6,
      },
      {
        title: 'Morning Sweat & Rhythm',
        category: 'Studio Sessions',
        image_url: '/images/class-zumba.jpg',
        caption: '7 AM Zumba & Fitness Dance community energy.',
        featured: 0,
        sort_order: 7,
      },
      {
        title: 'Main Studio Floor',
        category: 'Events',
        image_url: '/images/about-studio.jpg',
        caption: 'Sprung hardwood floors and acoustic lighting at Vortex.',
        featured: 0,
        sort_order: 8,
      },
    ];
    const stmt = db.prepare(`
      INSERT INTO gallery_items (title, category, image_url, caption, featured, sort_order)
      VALUES (@title, @category, @image_url, @caption, @featured, @sort_order)
    `);
    for (const g of items) stmt.run(g);
  }

  // 7. Seed Testimonials (clearly marked as sample)
  const testCount = db.prepare('SELECT COUNT(*) as count FROM testimonials').get() as { count: number };
  if (testCount.count === 0) {
    const testimonials = [
      {
        name: 'Ananya Sharma',
        role: 'Student — Contemporary & Hip-Hop',
        rating: 5,
        quote:
          'Joining Vortex completely transformed my confidence. The instructors break down complex choreography with patience while pushing you to perform like a pro.',
        is_sample: 1,
      },
      {
        name: 'Vikram & Priya Nair',
        role: 'Parents — Kids Dance Batch',
        rating: 5,
        quote:
          'Our 8-year-old counts down the hours to every Saturday class. The studio is spotless, safe, and the energy is unmatched.',
        is_sample: 1,
      },
      {
        name: 'Siddharth Rao',
        role: 'Client — Wedding Choreography',
        rating: 5,
        quote:
          'Rohan choreographed our entire sangeet in just 10 days—even our non-dancer relatives looked incredible on stage!',
        is_sample: 1,
      },
    ];
    const stmt = db.prepare(`
      INSERT INTO testimonials (name, role, rating, quote, is_sample)
      VALUES (@name, @role, @rating, @quote, @is_sample)
    `);
    for (const t of testimonials) stmt.run(t);
  }

  // 8. Seed FAQs
  const faqCount = db.prepare('SELECT COUNT(*) as count FROM faqs').get() as { count: number };
  if (faqCount.count === 0) {
    const faqs = [
      {
        question: 'Can complete beginners join without prior dance experience?',
        answer:
          'Absolutely! Over 60% of our students start with zero prior training. Our beginner batches focus on rhythm, basic grooves, and comfort before building into choreography.',
        sort_order: 1,
      },
      {
        question: 'How does the Free Trial Class work?',
        answer:
          'Simply submit the trial booking form on our website or message us on WhatsApp. You can attend one full session in your chosen style completely free before enrolling.',
        sort_order: 2,
      },
      {
        question: 'What should I wear and bring to my first class?',
        answer:
          'Wear comfortable, breathable athletic clothing and clean indoor sneakers (for Hip-Hop, Bollywood, Zumba) or bare feet/socks (for Contemporary & Classical). Bring a water bottle!',
        sort_order: 3,
      },
      {
        question: 'Do you offer custom Wedding Choreography packages?',
        answer:
          'Yes! We offer flexible studio and at-home choreography packages for couples, bridesmaids, groomsmen, and full family sangeet productions.',
        sort_order: 4,
      },
      {
        question: 'Are there separate batches for kids and adults?',
        answer:
          'Yes, our Kids Dance Classes (ages 4–11) run in dedicated age-appropriate batches with specialized instructors, separate from teen and adult batches.',
        sort_order: 5,
      },
    ];
    const stmt = db.prepare(`
      INSERT INTO faqs (question, answer, sort_order)
      VALUES (@question, @answer, @sort_order)
    `);
    for (const f of faqs) stmt.run(f);
  }

  // 9. Seed sample enquiry so admin dashboard has realistic initial state
  const enqCount = db.prepare('SELECT COUNT(*) as count FROM enquiries').get() as { count: number };
  if (enqCount.count === 0) {
    db.prepare(`
      INSERT INTO enquiries (student_name, parent_name, phone, email, preferred_style, age_group, preferred_batch, message, source, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'Riya Verma (Sample)',
      'Kavita Verma',
      '+91 98111 22334',
      'kavita.sample@example.com',
      'Kids Dance Classes',
      '4 – 11 Years',
      'Tue / Thu / Sat • 4:30 PM – 5:20 PM',
      'Looking for a weekend/evening trial class for my 7-year-old daughter.',
      'Trial Form',
      'New'
    );
  }
}
