const express = require('express');
const cors = require('cors');

const cleanText = (v) => (typeof v === 'string' ? v.trim() : '');
const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 190;

function normalizePhone(raw) {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/[\s().-]/g, '');
  if (!/^\+?\d{7,14}$/.test(cleaned) || cleaned.length > 15) return null;
  return cleaned;
}

function toMysqlFutureDatetime(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  const date = new Date(raw.trim());
  if (Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) return null;
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
}

function createRateLimiter(maxRequests = 15, windowMs = 10 * 60 * 1000) {
  const buckets = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const ip = req.ip || req.socket?.remoteAddress || 'local';
    const history = (buckets.get(ip) || []).filter((ts) => now - ts < windowMs);
    if (history.length >= maxRequests) {
      return res.status(429).json({ message: 'Too many submissions. Please wait a few minutes and try again.' });
    }
    history.push(now);
    buckets.set(ip, history);
    if (buckets.size > 500) {
      for (const [k, v] of buckets.entries()) {
        if (!v.some((ts) => now - ts < windowMs)) buckets.delete(k);
      }
    }
    next();
  };
}

module.exports = function createPublicRouter(db, publicOrigins) {
  const router = express.Router();
  const pool = db.promise();
  const submitLimiter = createRateLimiter(20, 10 * 60 * 1000);

  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (req.headers.origin && !publicOrigins.has(req.headers.origin)) {
      return res.sendStatus(403);
    }
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && !req.is('application/json')) {
      return res.status(415).json({ message: 'Content-Type must be application/json.' });
    }
    next();
  });

  router.use(cors({ origin: [...publicOrigins], credentials: false }));
  router.use(express.json({ limit: '24kb' }));

  // Aggregated public impact statistics (no PII)
  router.get('/stats', async (req, res, next) => {
    try {
      const [[summary]] = await pool.query(`
        SELECT
          COUNT(*) AS total_donations,
          COALESCE(SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END), 0) AS pending_donations,
          COALESCE(SUM(CASE WHEN status = 'Picked' THEN 1 ELSE 0 END), 0) AS picked_donations,
          COALESCE(SUM(CASE WHEN status = 'Distributed' THEN 1 ELSE 0 END), 0) AS distributed_donations,
          COALESCE(SUM(quantity), 0) AS total_food_kg,
          COALESCE(SUM(CASE WHEN status = 'Distributed' THEN quantity ELSE 0 END), 0) AS distributed_food_kg
        FROM Food_Donation
      `);
      const [[servedRow]] = await pool.query(
        'SELECT COALESCE(SUM(people_served), 0) AS people_served FROM Distribution'
      );
      const [[ngoRow]] = await pool.query('SELECT COUNT(*) AS active_ngos FROM NGO');
      const [[volRow]] = await pool.query('SELECT COUNT(*) AS active_volunteers FROM Volunteer');
      const [categories] = await pool.query(`
        SELECT food_type, COUNT(*) AS donation_count, COALESCE(SUM(quantity), 0) AS total_kg
        FROM Food_Donation
        GROUP BY food_type
        ORDER BY total_kg DESC
        LIMIT 8
      `);

      res.json({
        total_donations: Number(summary.total_donations),
        pending_donations: Number(summary.pending_donations),
        picked_donations: Number(summary.picked_donations),
        distributed_donations: Number(summary.distributed_donations),
        total_food_kg: Number(summary.total_food_kg),
        distributed_food_kg: Number(summary.distributed_food_kg),
        people_served: Number(servedRow.people_served),
        active_ngos: Number(ngoRow.active_ngos),
        active_volunteers: Number(volRow.active_volunteers),
        food_categories: categories.map((c) => ({
          food_type: c.food_type,
          donation_count: Number(c.donation_count),
          total_kg: Number(c.total_kg),
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  // Public NGO directory (omits private contact numbers)
  router.get('/ngos', async (req, res, next) => {
    try {
      const [rows] = await pool.query(
        'SELECT ngo_id, ngo_name, location FROM NGO ORDER BY ngo_name ASC'
      );
      res.json(rows);
    } catch (err) {
      next(err);
    }
  });

  // Public food donation submission (transactional, duplicate-safe, privacy-preserving)
  router.post('/donations', submitLimiter, async (req, res, next) => {
    const body = req.body || {};
    if (cleanText(body.website)) {
      return res.status(400).json({ message: 'Unable to verify submission.' });
    }

    const donorName = cleanText(body.donor_name);
    const contactNo = normalizePhone(body.contact_no);
    const pickupAddress = cleanText(body.pickup_address);
    const foodType = cleanText(body.food_type);
    const quantityNum = Number(body.quantity);
    const expiryMysql = toMysqlFutureDatetime(body.expiry_time);
    const notes = cleanText(body.notes);

    if (donorName.length < 2 || donorName.length > 50) {
      return res.status(400).json({ message: 'Enter a donor name between 2 and 50 characters.' });
    }
    if (!contactNo) {
      return res.status(400).json({ message: 'Enter a valid contact number (7 to 15 digits).' });
    }
    if (pickupAddress.length < 5 || pickupAddress.length > 150) {
      return res.status(400).json({ message: 'Enter a pickup address between 5 and 150 characters.' });
    }
    if (foodType.length < 2 || foodType.length > 50) {
      return res.status(400).json({ message: 'Select or enter a valid food type (2 to 50 characters).' });
    }
    if (!Number.isInteger(quantityNum) || quantityNum <= 0 || quantityNum > 100000) {
      return res.status(400).json({ message: 'Quantity must be a positive whole number in kilograms.' });
    }
    if (!expiryMysql) {
      return res.status(400).json({ message: 'Expiry date and time must be in the future.' });
    }
    if (notes.length > 500) {
      return res.status(400).json({ message: 'Additional notes must be 500 characters or fewer.' });
    }

    let conn;
    try {
      conn = await pool.getConnection();
      await conn.beginTransaction();

      // Match by phone without modifying or exposing existing Donor details
      const [existing] = await conn.execute(
        'SELECT donor_id FROM Donor WHERE contact_no = ? FOR UPDATE',
        [contactNo]
      );

      let donorId;
      if (existing.length > 0) {
        donorId = existing[0].donor_id;
      } else {
        const [donorInsert] = await conn.execute(
          'INSERT INTO Donor (name, contact_no, address) VALUES (?, ?, ?)',
          [donorName, contactNo, pickupAddress.slice(0, 100)]
        );
        donorId = donorInsert.insertId;
      }

      const [donationInsert] = await conn.execute(
        `INSERT INTO Food_Donation
          (donor_id, ngo_id, food_type, quantity, expiry_time, pickup_address, notes)
         VALUES (?, NULL, ?, ?, ?, ?, ?)`,
        [donorId, foodType, quantityNum, expiryMysql, pickupAddress, notes || null]
      );

      await conn.commit();
      res.status(201).json({
        donation_id: donationInsert.insertId,
        status: 'Pending',
        message: 'Thank you! Your food donation is registered and awaiting volunteer pickup.',
      });
    } catch (err) {
      if (conn) {
        try { await conn.rollback(); } catch { /* ignore rollback errors */ }
      }
      if (err.sqlState === '45000') {
        return res.status(400).json({ message: err.sqlMessage });
      }
      next(err);
    } finally {
      if (conn) conn.release();
    }
  });

  // Public volunteer registration (inserts into Volunteer without exposing existing rows)
  router.post('/volunteers', submitLimiter, async (req, res, next) => {
    const body = req.body || {};
    if (cleanText(body.website)) {
      return res.status(400).json({ message: 'Unable to verify submission.' });
    }

    const name = cleanText(body.name);
    const contactNo = normalizePhone(body.contact_no);
    const availability = cleanText(body.availability);
    const notes = cleanText(body.notes);

    if (name.length < 2 || name.length > 50) {
      return res.status(400).json({ message: 'Enter your name (2 to 50 characters).' });
    }
    if (!contactNo) {
      return res.status(400).json({ message: 'Enter a valid contact number (7 to 15 digits).' });
    }
    if (availability.length > 100) {
      return res.status(400).json({ message: 'Availability note must be 100 characters or fewer.' });
    }
    if (notes.length > 300) {
      return res.status(400).json({ message: 'Notes must be 300 characters or fewer.' });
    }

    try {
      await pool.execute(
        'INSERT INTO Volunteer (name, contact_no, availability, notes) VALUES (?, ?, ?, ?)',
        [name, contactNo, availability || null, notes || null]
      );
      res.status(201).json({
        message: 'Welcome aboard! Your volunteer registration has been saved.',
      });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          message: 'This contact number is already registered as a volunteer.',
        });
      }
      next(err);
    }
  });

  // Public contact form submission
  router.post('/contact', submitLimiter, async (req, res, next) => {
    const body = req.body || {};
    if (cleanText(body.website)) {
      return res.status(400).json({ message: 'Unable to verify submission.' });
    }

    const name = cleanText(body.name);
    const email = cleanText(body.email).toLowerCase();
    const subject = cleanText(body.subject);
    const message = cleanText(body.message);

    if (name.length < 2 || name.length > 60) {
      return res.status(400).json({ message: 'Enter your name (2 to 60 characters).' });
    }
    if (!validEmail(email)) {
      return res.status(400).json({ message: 'Enter a valid email address.' });
    }
    if (subject.length < 3 || subject.length > 120) {
      return res.status(400).json({ message: 'Enter a subject (3 to 120 characters).' });
    }
    if (message.length < 10 || message.length > 1000) {
      return res.status(400).json({ message: 'Enter a message between 10 and 1000 characters.' });
    }

    try {
      await pool.execute(
        'INSERT INTO Contact_Message (name, email, subject, message) VALUES (?, ?, ?, ?)',
        [name, email, subject, message]
      );
      res.status(201).json({
        message: 'Your message has been received. Our team will respond shortly.',
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
};
