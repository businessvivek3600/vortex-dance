import { db } from './db.js';
import { DanceClass, Instructor, TimetableBatch, FAQ } from '../src/types.js';

export interface BotSession {
  step: 'idle' | 'awaiting_style' | 'awaiting_name' | 'awaiting_phone' | 'awaiting_age';
  style?: string;
  name?: string;
  phone?: string;
}

export interface BotResponse {
  reply: string;
  session: BotSession;
  quickReplies?: string[];
  bookingCreated?: boolean;
}

function getSettings(): Record<string, string> {
  const rows = db.prepare('SELECT key, value FROM site_settings').all() as { key: string; value: string }[];
  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value;
  return map;
}

export async function sendOwnerNotification(payload: {
  student_name: string;
  phone: string;
  preferred_style: string;
  age_group: string;
  preferred_batch?: string;
  message?: string;
  source?: string;
}): Promise<{ sent: boolean; channel?: string; error?: string }> {
  const settings = getSettings();
  const botToken = settings.telegram_bot_token || process.env.TELEGRAM_BOT_TOKEN || '';
  const chatId = settings.telegram_chat_id || process.env.TELEGRAM_CHAT_ID || '';

  if (!botToken || !chatId) {
    return { sent: false, error: 'Telegram Bot Token or Chat ID not configured.' };
  }

  const text = [
    `🕺 *New Dance Academy Enquiry* (${payload.source || 'Website'})`,
    ``,
    `• *Student:* ${payload.student_name}`,
    `• *Phone:* ${payload.phone}`,
    `• *Style:* ${payload.preferred_style}`,
    `• *Age Group:* ${payload.age_group}`,
    payload.preferred_batch ? `• *Batch:* ${payload.preferred_batch}` : '',
    payload.message ? `• *Note:* ${payload.message}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'Markdown',
      }),
    });
    const json = (await res.json()) as { ok: boolean; description?: string };
    if (!json.ok) {
      return { sent: false, error: json.description || 'Telegram API error' };
    }
    return { sent: true, channel: 'Telegram' };
  } catch (err) {
    return { sent: false, error: err instanceof Error ? err.message : 'Network error' };
  }
}

export async function handleAssistantMessage(
  rawMessage: string,
  incomingSession?: BotSession
): Promise<BotResponse> {
  const msg = rawMessage.trim();
  const lower = msg.toLowerCase();
  const session: BotSession = incomingSession ? { ...incomingSession } : { step: 'idle' };

  const settings = getSettings();
  const classes = db
    .prepare('SELECT * FROM dance_classes WHERE active = 1 ORDER BY sort_order ASC')
    .all() as DanceClass[];
  const batches = db
    .prepare('SELECT * FROM timetable_batches WHERE active = 1 ORDER BY id ASC')
    .all() as TimetableBatch[];
  const instructors = db
    .prepare('SELECT * FROM instructors WHERE active = 1 ORDER BY sort_order ASC')
    .all() as Instructor[];
  const faqs = db
    .prepare('SELECT * FROM faqs WHERE active = 1 ORDER BY sort_order ASC')
    .all() as FAQ[];

  // Allow cancelling an active booking flow
  if (session.step !== 'idle' && (lower === 'cancel' || lower === 'stop' || lower === 'reset')) {
    return {
      reply: 'No problem! Booking cancelled. Ask me anything about our classes, fees, timings, or instructors.',
      session: { step: 'idle' },
      quickReplies: ['What classes do you offer?', 'Check monthly fees', 'Show batch timings', 'Book a free trial'],
    };
  }

  // Multi-step booking flow
  if (session.step === 'awaiting_style') {
    const matchedClass = classes.find(
      (c) => lower.includes(c.title.toLowerCase()) || c.title.toLowerCase().includes(lower)
    );
    const chosenStyle = matchedClass ? matchedClass.title : msg;
    return {
      reply: `Great choice — **${chosenStyle}**! What is the **student's full name**?`,
      session: { step: 'awaiting_name', style: chosenStyle },
    };
  }

  if (session.step === 'awaiting_name') {
    if (msg.length < 2) {
      return { reply: 'Please enter a valid name.', session };
    }
    return {
      reply: `Nice to meet you, ${msg}! Please share your **Phone / WhatsApp number** so our coordinator can confirm your trial slot:`,
      session: { ...session, step: 'awaiting_phone', name: msg },
    };
  }

  if (session.step === 'awaiting_phone') {
    const cleanPhone = msg.replace(/[^0-9+\-\s()]/g, '').trim();
    if (cleanPhone.length < 7) {
      return { reply: 'That looks too short—please enter a valid 10-digit phone or WhatsApp number.', session };
    }
    return {
      reply: 'Almost done! Which **age group** is the student in?',
      session: { ...session, step: 'awaiting_age', phone: cleanPhone },
      quickReplies: ['4 – 11 Years (Kids)', '12 – 17 Years (Teens)', '18+ Years (Adults)'],
    };
  }

  if (session.step === 'awaiting_age') {
    const studentName = session.name || 'Guest';
    const phone = session.phone || '';
    const style = session.style || 'General Trial';
    const ageGroup = msg;

    db.prepare(
      `INSERT INTO enquiries (student_name, parent_name, phone, email, preferred_style, age_group, preferred_batch, message, source, status)
       VALUES (?, '', ?, '', ?, ?, '', 'Booked via AI Studio Assistant', 'AI Assistant', 'New')`
    ).run(studentName, phone, style, ageGroup);

    await sendOwnerNotification({
      student_name: studentName,
      phone,
      preferred_style: style,
      age_group: ageGroup,
      message: 'Booked directly through the website AI Assistant.',
      source: 'AI Assistant',
    });

    return {
      reply: `Your Free Trial Class is confirmed!\n\n• Student: ${studentName}\n• Style: ${style}\n• Age Group: ${ageGroup}\n• Phone: ${phone}\n\nOur studio team has received your request and will reach out shortly.`,
      session: { step: 'idle' },
      quickReplies: ['Show batch timings', 'Studio address & hours'],
      bookingCreated: true,
    };
  }

  // Trigger booking flow
  if (
    lower.includes('book') ||
    lower.includes('trial') ||
    lower.includes('join') ||
    lower.includes('enroll') ||
    lower.includes('admission')
  ) {
    const matchedClass = classes.find((c) => lower.includes(c.title.toLowerCase()));
    if (matchedClass) {
      return {
        reply: `Let's book your Free Trial for **${matchedClass.title}**! What is the **student's full name**?`,
        session: { step: 'awaiting_name', style: matchedClass.title },
      };
    }
    return {
      reply: 'I can book your **Free Trial Class** right here! Which dance style would you like to try?',
      session: { step: 'awaiting_style' },
      quickReplies: classes.slice(0, 6).map((c) => c.title),
    };
  }

  // Specific dance class lookup
  const specificClass = classes.find(
    (c) => lower.includes(c.title.toLowerCase()) || lower.includes(c.slug.replace('-', ' '))
  );
  if (specificClass && !lower.includes('time') && !lower.includes('timing') && !lower.includes('batch')) {
    const matchingBatches = batches.filter(
      (b) => b.dance_style.toLowerCase() === specificClass.title.toLowerCase()
    );
    const batchText =
      matchingBatches.length > 0
        ? `\n\nUpcoming Batches:\n` +
          matchingBatches
            .map((b) => `• ${b.days} • ${b.timings} (${b.available_slots} slots left)`)
            .join('\n')
        : '';

    return {
      reply: `**${specificClass.title}** (${specificClass.level})\n${specificClass.short_description}\n\n• Age Group: ${specificClass.age_group}\n• Duration: ${specificClass.duration}\n• Fee: ${specificClass.monthly_fee}${batchText}`,
      session: { step: 'idle' },
      quickReplies: [`Book ${specificClass.title} trial`, 'Check all fees', 'Show all batches'],
    };
  }

  // Fees query
  if (lower.includes('fee') || lower.includes('price') || lower.includes('cost') || lower.includes('charge')) {
    const feeLines = classes.map((c) => `• ${c.title}: ${c.monthly_fee}`).join('\n');
    return {
      reply: `Here are our current monthly class fees:\n${feeLines}\n\nYour **first trial class is 100% FREE**!`,
      session: { step: 'idle' },
      quickReplies: ['Book a free trial', 'Show batch timings'],
    };
  }

  // Timings / Batches query
  if (lower.includes('time') || lower.includes('timing') || lower.includes('batch') || lower.includes('schedule')) {
    const filtered = specificClass
      ? batches.filter((b) => b.dance_style.toLowerCase() === specificClass.title.toLowerCase())
      : batches;
    const list = (filtered.length > 0 ? filtered : batches)
      .slice(0, 6)
      .map((b) => `• ${b.dance_style}: ${b.days} (${b.timings}) — ${b.available_slots} slots left`)
      .join('\n');
    return {
      reply: `Here are the weekly batch timings:\n${list}`,
      session: { step: 'idle' },
      quickReplies: ['Book a free trial', 'Check monthly fees'],
    };
  }

  // Instructors query
  if (lower.includes('instructor') || lower.includes('teacher') || lower.includes('faculty') || lower.includes('choreographer')) {
    const list = instructors
      .map((i) => `• ${i.name} — ${i.specialisation} (${i.experience})`)
      .join('\n');
    return {
      reply: `Meet our lead instructors at ${settings.academy_name || 'Vortex Dance Academy'}:\n${list}`,
      session: { step: 'idle' },
      quickReplies: ['Book a free trial', 'Show batch timings'],
    };
  }

  // Contact / Address / Hours
  if (
    lower.includes('address') ||
    lower.includes('location') ||
    lower.includes('where') ||
    lower.includes('hour') ||
    lower.includes('open') ||
    lower.includes('contact') ||
    lower.includes('phone')
  ) {
    return {
      reply: `You can visit or reach us here:\n• Address: ${settings.contact_address}\n• Hours: ${settings.opening_hours}\n• Phone: ${settings.contact_phone}\n• Email: ${settings.contact_email}`,
      session: { step: 'idle' },
      quickReplies: ['Book a free trial', 'What classes do you offer?'],
    };
  }

  // All Classes query
  if (lower.includes('class') || lower.includes('style') || lower.includes('offer') || lower.includes('dance')) {
    const list = classes.map((c) => `• ${c.title} (${c.age_group}) — ${c.monthly_fee}`).join('\n');
    return {
      reply: `We offer ${classes.length} specialized dance styles:\n${list}\n\nTap any style or ask me about it for details!`,
      session: { step: 'idle' },
      quickReplies: classes.slice(0, 4).map((c) => c.title),
    };
  }

  // FAQ fuzzy match
  const matchedFaq = faqs.find((f) =>
    f.question
      .toLowerCase()
      .split(/\s+/)
      .some((w) => w.length > 4 && lower.includes(w))
  );
  if (matchedFaq) {
    return {
      reply: `**${matchedFaq.question}**\n${matchedFaq.answer}`,
      session: { step: 'idle' },
      quickReplies: ['Book a free trial', 'What classes do you offer?'],
    };
  }

  // Optional Free-Tier Gemini fallback if configured
  const geminiKey = settings.gemini_api_key || process.env.GEMINI_API_KEY || '';
  if (geminiKey) {
    try {
      const systemContext = `You are the friendly studio concierge for ${settings.academy_name}. Answer concisely using ONLY this studio data:
Classes: ${classes.map((c) => `${c.title} (${c.monthly_fee}, ${c.age_group})`).join('; ')}
Batches: ${batches.map((b) => `${b.dance_style} ${b.days} ${b.timings}`).join('; ')}
Instructors: ${instructors.map((i) => `${i.name} (${i.specialisation})`).join('; ')}
Address: ${settings.contact_address}, Hours: ${settings.opening_hours}, Phone: ${settings.contact_phone}.`;

      const gemRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: `${systemContext}\n\nVisitor question: ${msg}` }] }],
          }),
        }
      );
      if (gemRes.ok) {
        const gemJson = (await gemRes.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const aiText = gemJson.candidates?.[0]?.content?.parts?.[0]?.text;
        if (aiText) {
          return {
            reply: aiText,
            session: { step: 'idle' },
            quickReplies: ['Book a free trial', 'Show batch timings'],
          };
        }
      }
    } catch {
      // Fall back to deterministic reply below
    }
  }

  return {
    reply: `I can help you with **Dance Classes**, **Monthly Fees**, **Batch Timings**, **Instructors**, **Studio Address**, or **Booking a Free Trial Class** right here! What would you like to know?`,
    session: { step: 'idle' },
    quickReplies: ['What classes do you offer?', 'Check monthly fees', 'Show batch timings', 'Book a free trial'],
  };
}
