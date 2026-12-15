const express = require('express');
const installAdmin = require('./admin');
const createPublicRouter = require('./publicRoutes');

function toMysqlDatetime(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  const date = new Date(raw.trim());
  if (Number.isNaN(date.getTime())) return null;
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
}

async function createApp(db, options = {}) {
  const app = express();
  const publicOrigins = options.publicOrigins || new Set([
    process.env.PUBLIC_ORIGIN || 'http://localhost:5173',
    'http://127.0.0.1:5173',
  ]);

  app.get('/', (req, res) => res.send('Server working'));
  app.use('/api/public', createPublicRouter(db, publicOrigins));

  const adminRouter = await installAdmin(app, db, options);
  adminRouter.use((req, res, next) => {
    if (
      req.method === 'POST' &&
      (!req.body ||
        Object.values(req.body).some(
          (value) => value !== null && !['string', 'number'].includes(typeof value)
        ))
    ) {
      return res.status(400).json({ message: 'Invalid input.' });
    }
    next();
  });

  registerWorkflow(adminRouter, db);

  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'This entry already exists. Check the contact number.' });
    }
    if (err.sqlState === '45000') {
      return res.status(400).json({ message: err.sqlMessage });
    }
    if (
      err.status === 400 ||
      err.status === 413 ||
      ['ER_NO_REFERENCED_ROW_2', 'ER_BAD_NULL_ERROR', 'ER_CHECK_CONSTRAINT_VIOLATED'].includes(err.code)
    ) {
      return res.status(400).json({ message: 'Check your input and try again.' });
    }
    console.error('Request failed', err.code || err.message);
    res.status(500).json({ message: 'Unable to process request.' });
  });

  return app;
}

function registerWorkflow(router, db) {
  const pool = db.promise();

  router.post('/add-donation', async (req, res, next) => {
    try {
      const { donor_id, ngo_id, food_type, quantity, expiry_time, pickup_address, notes } = req.body || {};
      const donorId = Number(donor_id);
      const ngoId = ngo_id ? Number(ngo_id) : null;
      const qty = Number(quantity);
      const expiryMysql = toMysqlDatetime(expiry_time);
      const foodType = typeof food_type === 'string' ? food_type.trim() : '';
      const addr = typeof pickup_address === 'string' ? pickup_address.trim() || null : null;
      const noteText = typeof notes === 'string' ? notes.trim() || null : null;

      if (!Number.isInteger(donorId) || donorId <= 0 || !foodType || foodType.length > 50) {
        return res.status(400).json({ message: 'Select a donor and enter a valid food type.' });
      }
      if (ngoId !== null && (!Number.isInteger(ngoId) || ngoId <= 0)) {
        return res.status(400).json({ message: 'Invalid NGO selection.' });
      }
      if (!Number.isInteger(qty) || qty <= 0) {
        return res.status(400).json({ message: 'Quantity must be a positive whole number in kg.' });
      }
      if (!expiryMysql) {
        return res.status(400).json({ message: 'Enter a valid expiry date and time.' });
      }
      if (addr && addr.length > 150) {
        return res.status(400).json({ message: 'Pickup address must be 150 characters or fewer.' });
      }
      if (noteText && noteText.length > 500) {
        return res.status(400).json({ message: 'Notes must be 500 characters or fewer.' });
      }

      const [result] = await pool.execute(
        `INSERT INTO Food_Donation
          (donor_id, ngo_id, food_type, quantity, expiry_time, pickup_address, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [donorId, ngoId, foodType, qty, expiryMysql, addr, noteText]
      );
      res.status(201).json({ message: 'Donation added successfully', donation_id: result.insertId });
    } catch (err) {
      next(err);
    }
  });

  router.post('/pickup', async (req, res, next) => {
    let conn;
    try {
      const donationId = Number(req.body?.donation_id);
      const volunteerId = Number(req.body?.volunteer_id);
      if (!Number.isInteger(donationId) || donationId <= 0 || !Number.isInteger(volunteerId) || volunteerId <= 0) {
        return res.status(400).json({ message: 'Select both a pending donation and a volunteer.' });
      }

      conn = await pool.getConnection();
      await conn.beginTransaction();

      const [[donation]] = await conn.execute(
        'SELECT donation_id, status FROM Food_Donation WHERE donation_id = ? FOR UPDATE',
        [donationId]
      );
      if (!donation) {
        await conn.rollback();
        return res.status(404).json({ message: 'Donation not found.' });
      }
      if (donation.status !== 'Pending') {
        await conn.rollback();
        return res.status(409).json({ message: `Only Pending donations can be assigned for pickup (current: ${donation.status}).` });
      }

      const [[volunteer]] = await conn.execute(
        'SELECT volunteer_id FROM Volunteer WHERE volunteer_id = ?',
        [volunteerId]
      );
      if (!volunteer) {
        await conn.rollback();
        return res.status(404).json({ message: 'Selected volunteer not found.' });
      }

      await conn.execute('INSERT INTO Pickup (donation_id, volunteer_id) VALUES (?, ?)', [
        donationId,
        volunteerId,
      ]);
      await conn.commit();
      res.json({ message: 'Pickup assigned successfully' });
    } catch (err) {
      if (conn) {
        try { await conn.rollback(); } catch { /* ignore */ }
      }
      next(err);
    } finally {
      if (conn) conn.release();
    }
  });

  router.post('/distribution', async (req, res, next) => {
    let conn;
    try {
      const donationId = Number(req.body?.donation_id);
      const ngoId = Number(req.body?.ngo_id);
      const peopleServed = Number(req.body?.people_served);
      if (
        !Number.isInteger(donationId) ||
        donationId <= 0 ||
        !Number.isInteger(ngoId) ||
        ngoId <= 0 ||
        !Number.isInteger(peopleServed) ||
        peopleServed < 0
      ) {
        return res.status(400).json({ message: 'Provide a valid picked donation, NGO, and non-negative people served count.' });
      }

      conn = await pool.getConnection();
      await conn.beginTransaction();

      const [[donation]] = await conn.execute(
        'SELECT donation_id, status FROM Food_Donation WHERE donation_id = ? FOR UPDATE',
        [donationId]
      );
      if (!donation) {
        await conn.rollback();
        return res.status(404).json({ message: 'Donation not found.' });
      }
      if (donation.status !== 'Picked') {
        await conn.rollback();
        return res.status(409).json({ message: `Only Picked donations can be distributed (current: ${donation.status}).` });
      }

      const [[ngo]] = await conn.execute('SELECT ngo_id FROM NGO WHERE ngo_id = ?', [ngoId]);
      if (!ngo) {
        await conn.rollback();
        return res.status(404).json({ message: 'Selected NGO not found.' });
      }

      await conn.execute(
        'INSERT INTO Distribution (donation_id, ngo_id, people_served) VALUES (?, ?, ?)',
        [donationId, ngoId, peopleServed]
      );
      await conn.commit();
      res.json({ message: 'Food distributed successfully' });
    } catch (err) {
      if (conn) {
        try { await conn.rollback(); } catch { /* ignore */ }
      }
      next(err);
    } finally {
      if (conn) conn.release();
    }
  });

  router.get('/donations', async (req, res, next) => {
    try {
      const sql = `
        SELECT
          f.donation_id,
          f.donor_id,
          d.name AS donor,
          d.contact_no AS donor_contact,
          COALESCE(f.pickup_address, d.address) AS pickup_address,
          f.ngo_id,
          n.ngo_name AS ngo,
          f.food_type,
          f.quantity,
          f.status,
          f.expiry_time,
          f.donation_date,
          f.notes,
          v.name AS volunteer,
          p.pickup_time,
          dist_n.ngo_name AS distributed_ngo,
          dist.people_served,
          dist.distribution_date
        FROM Food_Donation f
        JOIN Donor d ON f.donor_id = d.donor_id
        LEFT JOIN NGO n ON f.ngo_id = n.ngo_id
        LEFT JOIN (
          SELECT p1.donation_id, p1.volunteer_id, p1.pickup_time
          FROM Pickup p1
          INNER JOIN (
            SELECT donation_id, MAX(pickup_id) AS max_id FROM Pickup GROUP BY donation_id
          ) latest_p ON p1.pickup_id = latest_p.max_id
        ) p ON f.donation_id = p.donation_id
        LEFT JOIN Volunteer v ON p.volunteer_id = v.volunteer_id
        LEFT JOIN (
          SELECT d1.donation_id, d1.ngo_id, d1.people_served, d1.distribution_date
          FROM Distribution d1
          INNER JOIN (
            SELECT donation_id, MAX(distribution_id) AS max_id FROM Distribution GROUP BY donation_id
          ) latest_d ON d1.distribution_id = latest_d.max_id
        ) dist ON f.donation_id = dist.donation_id
        LEFT JOIN NGO dist_n ON dist.ngo_id = dist_n.ngo_id
        ORDER BY f.donation_id DESC
      `;
      const [rows] = await pool.query(sql);
      res.json(rows);
    } catch (err) {
      next(err);
    }
  });

  router.get('/donors', async (req, res, next) => {
    try {
      const [rows] = await pool.query('SELECT * FROM Donor ORDER BY donor_id DESC');
      res.json(rows);
    } catch (err) {
      next(err);
    }
  });

  router.get('/volunteers', async (req, res, next) => {
    try {
      const [rows] = await pool.query('SELECT * FROM Volunteer ORDER BY volunteer_id DESC');
      res.json(rows);
    } catch (err) {
      next(err);
    }
  });

  router.get('/ngos', async (req, res, next) => {
    try {
      const [rows] = await pool.query('SELECT * FROM NGO ORDER BY ngo_id DESC');
      res.json(rows);
    } catch (err) {
      next(err);
    }
  });

  router.get('/pending', async (req, res, next) => {
    try {
      const [result] = await pool.query('CALL get_pending_donations()');
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  router.get('/total-food', async (req, res, next) => {
    try {
      const [result] = await pool.query('CALL total_food_quantity()');
      res.json(result[0]);
    } catch (err) {
      next(err);
    }
  });

  router.get('/api/admin/analytics', async (req, res, next) => {
    try {
      const [[summary]] = await pool.query(`
        SELECT
          COUNT(*) AS total_donations,
          COALESCE(SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END), 0) AS pending_donations,
          COALESCE(SUM(CASE WHEN status = 'Picked' THEN 1 ELSE 0 END), 0) AS picked_donations,
          COALESCE(SUM(CASE WHEN status = 'Distributed' THEN 1 ELSE 0 END), 0) AS distributed_donations,
          COALESCE(SUM(quantity), 0) AS total_food_kg,
          COALESCE(SUM(CASE WHEN status = 'Distributed' THEN quantity ELSE 0 END), 0) AS distributed_food_kg,
          ROUND(COALESCE(AVG(quantity), 0), 2) AS avg_quantity_kg
        FROM Food_Donation
      `);
      const [[counts]] = await pool.query(`
        SELECT
          (SELECT COUNT(*) FROM Donor) AS total_donors,
          (SELECT COUNT(*) FROM NGO) AS total_ngos,
          (SELECT COUNT(*) FROM Volunteer) AS total_volunteers,
          (SELECT COALESCE(SUM(people_served), 0) FROM Distribution) AS people_served,
          (SELECT COUNT(*) FROM Contact_Message WHERE status = 'New') AS unread_messages
      `);
      const [monthlyTrends] = await pool.query(`
        SELECT
          DATE_FORMAT(donation_date, '%Y-%m') AS month,
          COUNT(*) AS donations,
          COALESCE(SUM(quantity), 0) AS total_kg,
          COALESCE(SUM(CASE WHEN status = 'Distributed' THEN quantity ELSE 0 END), 0) AS distributed_kg
        FROM Food_Donation
        GROUP BY DATE_FORMAT(donation_date, '%Y-%m')
        ORDER BY month ASC
      `);
      const [foodTypes] = await pool.query(`
        SELECT food_type, COUNT(*) AS donations, COALESCE(SUM(quantity), 0) AS total_kg
        FROM Food_Donation
        GROUP BY food_type
        ORDER BY total_kg DESC
      `);
      const [topDonors] = await pool.query(`
        SELECT d.donor_id, d.name, COUNT(f.donation_id) AS donations, COALESCE(SUM(f.quantity), 0) AS total_kg
        FROM Donor d
        JOIN Food_Donation f ON f.donor_id = d.donor_id
        GROUP BY d.donor_id, d.name
        ORDER BY total_kg DESC
        LIMIT 5
      `);
      const [ngoReportSets] = await pool.query('CALL get_ngo_distribution_report()');
      const [volunteerReportSets] = await pool.query('CALL get_volunteer_report()');

      const totalDonations = Number(summary.total_donations);
      const distributedDonations = Number(summary.distributed_donations);
      const totalKg = Number(summary.total_food_kg);
      const distributedKg = Number(summary.distributed_food_kg);

      res.json({
        summary: {
          total_donations: totalDonations,
          pending_donations: Number(summary.pending_donations),
          picked_donations: Number(summary.picked_donations),
          distributed_donations: distributedDonations,
          total_food_kg: totalKg,
          distributed_food_kg: distributedKg,
          avg_quantity_kg: Number(summary.avg_quantity_kg),
          total_donors: Number(counts.total_donors),
          total_ngos: Number(counts.total_ngos),
          total_volunteers: Number(counts.total_volunteers),
          people_served: Number(counts.people_served),
          unread_messages: Number(counts.unread_messages),
          count_efficiency_percent:
            totalDonations > 0 ? Number(((distributedDonations / totalDonations) * 100).toFixed(1)) : 0,
          kg_efficiency_percent:
            totalKg > 0 ? Number(((distributedKg / totalKg) * 100).toFixed(1)) : 0,
        },
        monthly_trends: monthlyTrends.map((m) => ({
          month: m.month,
          donations: Number(m.donations),
          total_kg: Number(m.total_kg),
          distributed_kg: Number(m.distributed_kg),
        })),
        food_types: foodTypes.map((f) => ({
          food_type: f.food_type,
          donations: Number(f.donations),
          total_kg: Number(f.total_kg),
        })),
        top_donors: topDonors.map((d) => ({
          donor_id: d.donor_id,
          name: d.name,
          donations: Number(d.donations),
          total_kg: Number(d.total_kg),
        })),
        ngo_report: (ngoReportSets[0] || []).map((r) => ({
          ngo_id: r.ngo_id,
          ngo_name: r.ngo_name,
          distribution_count: Number(r.distribution_count),
          food_received_kg: Number(r.food_received_kg),
          people_served: Number(r.people_served),
        })),
        volunteer_report: (volunteerReportSets[0] || []).map((r) => ({
          volunteer_id: r.volunteer_id,
          volunteer_name: r.volunteer_name,
          pickup_count: Number(r.pickup_count),
          food_handled_kg: Number(r.food_handled_kg),
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  router.get('/api/admin/messages', async (req, res, next) => {
    try {
      const [rows] = await pool.query(
        'SELECT message_id, name, email, subject, message, status, created_at FROM Contact_Message ORDER BY message_id DESC'
      );
      res.json(rows);
    } catch (err) {
      next(err);
    }
  });

  router.patch('/api/admin/messages/:id', async (req, res, next) => {
    try {
      if (!/^[1-9]\d*$/.test(req.params.id)) return res.sendStatus(400);
      const status = req.body?.status;
      if (!['New', 'Read', 'Resolved'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status value.' });
      }
      const [result] = await pool.execute(
        'UPDATE Contact_Message SET status = ? WHERE message_id = ?',
        [status, req.params.id]
      );
      if (!result.affectedRows) return res.sendStatus(404);
      res.json({ message: 'Message status updated.' });
    } catch (err) {
      next(err);
    }
  });
}

module.exports = createApp;
if (require.main === module) {
  const port = Number(process.env.PORT) || 5000;
  createApp(require('./db'))
    .then((app) => {
      app.listen(port, 'localhost', () =>
        console.log(`FWMS API running on http://localhost:${port}`)
      );
    })
    .catch((err) => {
      console.error('Unable to initialize FWMS', err.code || err.message);
      process.exit(1);
    });
}
