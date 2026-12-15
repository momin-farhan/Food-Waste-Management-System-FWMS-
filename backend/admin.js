const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const scrypt = require('node:util').promisify(crypto.scrypt);
const jwt = require('jsonwebtoken');
const cors = require('cors');
const express = require('express');

const derive = (password, salt) =>
  scrypt(password, salt, 64, {
    N: 2 ** 15,
    r: 8,
    p: 3,
    maxmem: 64 * 1024 * 1024,
  });

const validText = (value, max) =>
  typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max;

const validOptionalText = (value, max) =>
  value === undefined || value === null || (typeof value === 'string' && value.trim().length <= max);

const validPassword = (value) =>
  typeof value === 'string' && value.length >= 12 && value.length <= 128;

module.exports = async function installAdmin(app, connection, options = {}) {
  const db = connection.promise();
  const schema = fs.readFileSync(path.join(__dirname, '../database/admin.sql'), 'utf8');
  await db.query(schema);

  const getAdmin = async () => (await db.query('SELECT * FROM FWMS_Admin WHERE id=1'))[0][0];
  const profile = (row) => ({ name: row.display_name, email: row.email, role: 'admin' });
  const codePath = options.codePath || path.join(os.homedir(), 'FWMS-setup-code.txt');
  let code;
  if (!(await getAdmin())) {
    code = crypto.randomBytes(12).toString('hex');
    fs.writeFileSync(codePath, code, { mode: 0o600 });
    console.log('First admin setup code saved to ' + codePath);
  }

  const key = crypto.randomBytes(32);
  const sessions = new Set();
  const cookie = { httpOnly: true, sameSite: 'strict', path: '/' };
  const adminOrigins = options.adminOrigins || new Set([
    process.env.ADMIN_ORIGIN || 'http://localhost:5174',
    'http://127.0.0.1:5174',
  ]);

  const adminRouter = express.Router();

  adminRouter.use(
    cors({
      origin: [...adminOrigins],
      credentials: true,
      allowedHeaders: ['Content-Type', 'X-FWMS-Admin'],
    })
  );

  adminRouter.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (req.method === 'OPTIONS') return next();
    if (req.headers.origin && !adminOrigins.has(req.headers.origin)) {
      return res.sendStatus(403);
    }
    if (req.headers['x-fwms-admin'] !== '1') {
      return res.sendStatus(403);
    }
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      if (!adminOrigins.has(req.headers.origin) || !req.is('application/json')) {
        return res.sendStatus(403);
      }
    }
    next();
  });

  adminRouter.use(express.json({ limit: '24kb' }));

  const fail = (res, status, message) => res.status(status).json({ message });

  const signIn = (res, row) => {
    const sid = crypto.randomUUID();
    const token = jwt.sign({ sid, role: 'admin' }, key, {
      subject: '1',
      expiresIn: '8h',
      algorithm: 'HS256',
      issuer: 'fwms',
    });
    sessions.add(sid);
    setTimeout(() => sessions.delete(sid), 28800000).unref();
    res.cookie('fwms_session', token, { ...cookie, maxAge: 28800000 });
    res.json(profile(row));
  };

  let attempts = [];
  const limit = (req, res, next) => {
    attempts = attempts.filter((t) => Date.now() - t < 60000);
    if (attempts.length >= 8) {
      return fail(res, 429, 'Too many attempts. Try again in a minute.');
    }
    attempts.push(Date.now());
    next();
  };

  adminRouter.get('/auth/setup', (req, res) => res.json({ required: Boolean(code) }));

  adminRouter.post('/auth/setup', limit, async (req, res, next) => {
    try {
      const { setupCode, name, email, password } = req.body || {};
      if (!code || setupCode !== code) {
        return fail(res, 403, 'Check the current setup code or sign in.');
      }
      if (
        !validText(name, 60) ||
        !validText(email, 190) ||
        !/^\S+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !validPassword(password)
      ) {
        return fail(res, 400, 'Enter a name, valid email and 12–128 character password.');
      }
      const salt = crypto.randomBytes(16).toString('hex');
      const hash = await derive(password, salt);
      await db.execute(
        'INSERT INTO FWMS_Admin (id,display_name,email,password_hash) VALUES (1,?,?,?)',
        [name.trim(), email.trim().toLowerCase(), salt + ':' + hash.toString('hex')]
      );
      code = undefined;
      try {
        fs.unlinkSync(codePath);
      } catch {
        console.warn('Remove the expired setup code file.');
      }
      signIn(res, await getAdmin());
    } catch (err) {
      next(err);
    }
  });

  adminRouter.post('/auth/login', limit, async (req, res, next) => {
    try {
      const { email, password } = req.body || {};
      const row = await getAdmin();
      const deny = () => fail(res, 401, 'Incorrect email or password.');
      if (!row || !validText(email, 190) || !validPassword(password)) return deny();
      const [salt, hash] = row.password_hash.split(':');
      const matches = crypto.timingSafeEqual(
        await derive(password, salt),
        Buffer.from(hash, 'hex')
      );
      if (!matches || row.email !== email.trim().toLowerCase()) return deny();
      attempts = [];
      signIn(res, row);
    } catch (err) {
      next(err);
    }
  });

  // Every route registered below this point requires an active admin session.
  adminRouter.use((req, res, next) => {
    try {
      const token = req.headers.cookie?.match(/(?:^|;\s*)fwms_session=([^;]+)/)?.[1];
      const claims = jwt.verify(token, key, {
        algorithms: ['HS256'],
        issuer: 'fwms',
        subject: '1',
      });
      if (claims.role !== 'admin' || !sessions.has(claims.sid)) return res.sendStatus(401);
      req.sid = claims.sid;
    } catch {
      return fail(res, 401, 'Sign in to continue.');
    }
    next();
  });

  adminRouter.post('/auth/logout', (req, res) => {
    sessions.delete(req.sid);
    res.clearCookie('fwms_session', cookie).sendStatus(204);
  });

  adminRouter.get('/auth/me', async (req, res, next) => {
    try {
      res.json(profile(await getAdmin()));
    } catch (err) {
      next(err);
    }
  });

  adminRouter.put('/auth/me', async (req, res, next) => {
    try {
      const { name } = req.body || {};
      if (!validText(name, 60)) return fail(res, 400, 'Enter a display name.');
      await db.execute('UPDATE FWMS_Admin SET display_name=? WHERE id=1', [name.trim()]);
      res.json(profile(await getAdmin()));
    } catch (err) {
      next(err);
    }
  });

  // Identifiers come exclusively from this fixed list. Bind all user input.
  for (const [route, table, id, name, place, extras, refs] of [
    ['donors', 'Donor', 'donor_id', 'name', 'address', [], ['Food_Donation']],
    ['ngos', 'NGO', 'ngo_id', 'ngo_name', 'location', [], ['Food_Donation', 'Distribution']],
    ['volunteers', 'Volunteer', 'volunteer_id', 'name', null, [['availability', 100], ['notes', 300]], ['Pickup']],
  ]) {
    const extraNames = extras.map(([col]) => col);
    const fields = [name, 'contact_no', ...(place ? [place] : []), ...extraNames];

    const save = async (req, res, next) => {
      try {
        const data = req.body || {};
        if (
          !validText(data[name], 50) ||
          ((data.contact_no || table === 'Donor') && !validText(data.contact_no, 15)) ||
          (place && (data[place] || table === 'NGO') && !validText(data[place], 100)) ||
          extras.some(([col, max]) => !validOptionalText(data[col], max))
        ) {
          return fail(res, 400, 'Check all required fields and lengths.');
        }

        const values = fields.map((f) => (typeof data[f] === 'string' ? data[f].trim() || null : null));
        if (req.method === 'POST') {
          const [result] = await db.execute(
            `INSERT INTO ${table} (${fields.join(',')}) VALUES (${fields.map(() => '?').join(',')})`,
            values
          );
          return res.status(201).json({ id: result.insertId });
        }
        if (!/^[1-9]\d*$/.test(req.params.id)) return res.sendStatus(400);
        const [result] = await db.execute(
          `UPDATE ${table} SET ${fields.map((f) => `${f}=?`).join(',')} WHERE ${id}=?`,
          [...values, req.params.id]
        );
        res.sendStatus(result.affectedRows ? 204 : 404);
      } catch (err) {
        next(err);
      }
    };

    adminRouter.post('/' + route, save);
    adminRouter.put('/' + route + '/:id', save);
    adminRouter.delete('/' + route + '/:id', async (req, res, next) => {
      try {
        if (!/^[1-9]\d*$/.test(req.params.id)) return res.sendStatus(400);
        const guard = refs
          .map((t) => `NOT EXISTS (SELECT 1 FROM ${t} WHERE ${t}.${id}=${table}.${id})`)
          .join(' AND ');
        const [result] = await db.execute(
          `DELETE FROM ${table} WHERE ${id}=? AND ${guard}`,
          [req.params.id]
        );
        if (!result.affectedRows) {
          return fail(
            res,
            409,
            'Record is missing or linked to donation history. Linked records cannot be removed.'
          );
        }
        res.sendStatus(204);
      } catch (err) {
        next(err);
      }
    });
  }

  app.use('/', adminRouter);
  return adminRouter;
};
