const express = require('express');
const installAdmin = require('./admin');

async function createApp(db, options) {
  const app = express();
  app.get('/', (req, res) => res.send('Server working'));
  await installAdmin(app,db,options);
  app.use((req,res,next) => {
    if (req.method === 'POST' && (!req.body || Object.values(req.body).some(
      value => value !== null && !['string','number'].includes(typeof value)))) {
      return res.status(400).json({message:'Invalid input.'});
    }
    next();
  });
  registerWorkflow(app,db);
  app.use((err,req,res,next) => {
    if (res.headersSent) return next(err);
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({message:'This entry already exists. Check the contact number.'});
    if (err.sqlState === '45000') return res.status(400).json({message:err.sqlMessage});
    if (err.status === 400 || err.status === 413 || ['ER_NO_REFERENCED_ROW_2','ER_BAD_NULL_ERROR','ER_CHECK_CONSTRAINT_VIOLATED'].includes(err.code))
      return res.status(400).json({message:'Check your input and try again.'});
    console.error('Request failed',err.code);
    res.status(500).json({message:'Unable to process request.'});
  });
  return app;
}

function registerWorkflow(app,db) {
  app.post('/add-donation', (req, res, next) => {
    const { donor_id, ngo_id, food_type, quantity, expiry_time } = req.body;
    const sql = `INSERT INTO Food_Donation (donor_id, ngo_id, food_type, quantity, expiry_time) VALUES (?, ?, ?, ?, ?)`;
    db.query(sql, [donor_id, ngo_id || null, food_type, quantity, expiry_time], (err, result) => {
      if (err) return next(err);
      res.json({ message: 'Donation added successfully' });
    });
  });

  app.post('/pickup', (req, res, next) => {
    const { donation_id, volunteer_id } = req.body;
    const sql = `INSERT INTO Pickup (donation_id, volunteer_id) VALUES (?, ?)`;
    db.query(sql, [donation_id, volunteer_id], (err, result) => {
      if (err) return next(err);
      res.json({ message: 'Pickup assigned successfully' });
    });
  });

  app.post('/distribution', (req, res, next) => {
    const { donation_id, ngo_id, people_served } = req.body;
    const sql = `INSERT INTO Distribution (donation_id, ngo_id, people_served) VALUES (?, ?, ?)`;
    db.query(sql, [donation_id, ngo_id, people_served], (err, result) => {
      if (err) return next(err);
      res.json({ message: 'Food distributed successfully' });
    });
  });

  app.get('/donations', (req, res, next) => {
    const sql = `
      SELECT
        f.donation_id,
        d.name AS donor,
        n.ngo_name AS ngo,
        f.food_type,
        f.quantity,
        f.status,
        f.expiry_time
      FROM Food_Donation f
      JOIN Donor d ON f.donor_id = d.donor_id
      LEFT JOIN NGO n ON f.ngo_id = n.ngo_id
    `;
    db.query(sql, (err, result) => {
      if (err) return next(err);
      res.json(result);
    });
  });

  app.get('/donors', (req, res, next) => {
    db.query("SELECT * FROM Donor", (err, result) => {
      if (err) return next(err);
      res.json(result);
    });
  });

  app.get('/volunteers', (req, res, next) => {
    db.query("SELECT * FROM Volunteer", (err, result) => {
      if (err) return next(err);
      res.json(result);
    });
  });

  app.get('/ngos', (req, res, next) => {
    db.query("SELECT * FROM NGO", (err, result) => {
      if (err) return next(err);
      res.json(result);
    });
  });

  app.get('/pending', (req, res, next) => {
    db.query("CALL get_pending_donations()", (err, result) => {
      if (err) return next(err);
      res.json(result);
    });
  });

  app.get('/total-food', (req, res, next) => {
    db.query("CALL total_food_quantity()", (err, result) => {
      if (err) return next(err);
      res.json(result[0]);
    });
  });

}

module.exports = createApp;
if (require.main === module) {
  createApp(require('./db')).then(app => {
    app.listen(5000,'localhost',() => console.log('FWMS API running on http://localhost:5000'));
  }).catch(err => {
    console.error('Unable to initialize FWMS',err.code);
    process.exit(1);
  });
}
