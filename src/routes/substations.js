const express = require('express');
const { pool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { validateSubstation } = require('../utils/validators');

const router = express.Router();

router.use(requireAuth);

/**
 * GET /api/substations
 * List all substations
 */
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM SUBSTATION ORDER BY substation_name ASC');
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/substations/:id
 * Retrieve a single substation
 */
router.get('/:id', async (req, res, next) => {
  try {
    const id = decodeURIComponent(req.params.id);
    const [rows] = await pool.query('SELECT * FROM SUBSTATION WHERE substation_name = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: `Substation '${id}' not found.` });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/substations
 * Create a new substation
 */
router.post('/', async (req, res, next) => {
  try {
    const { isValid, errors } = validateSubstation(req.body, false);
    if (!isValid) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const {
      substation_name,
      location,
      voltage_kv,
      operational_status = 'Operational'
    } = req.body;

    const query = `
      INSERT INTO SUBSTATION (substation_name, location, voltage_kv, operational_status)
      VALUES (?, ?, ?, ?);
    `;
    await pool.query(query, [substation_name.trim(), location.trim(), Number(voltage_kv), operational_status]);

    const [rows] = await pool.query('SELECT * FROM SUBSTATION WHERE substation_name = ?', [substation_name.trim()]);
    res.status(201).json({
      message: 'Substation created successfully.',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/substations/:id
 * Update an existing substation
 */
router.put('/:id', async (req, res, next) => {
  try {
    const id = decodeURIComponent(req.params.id);
    const [existing] = await pool.query('SELECT * FROM SUBSTATION WHERE substation_name = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: `Substation '${id}' not found.` });
    }

    const { isValid, errors } = validateSubstation(req.body, true);
    if (!isValid) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const current = existing[0];
    const location = req.body.location !== undefined ? req.body.location.trim() : current.location;
    const voltage_kv = req.body.voltage_kv !== undefined ? Number(req.body.voltage_kv) : current.voltage_kv;
    const operational_status = req.body.operational_status !== undefined ? req.body.operational_status : current.operational_status;

    const query = `
      UPDATE SUBSTATION
      SET location = ?, voltage_kv = ?, operational_status = ?
      WHERE substation_name = ?;
    `;
    await pool.query(query, [location, voltage_kv, operational_status, id]);

    const [rows] = await pool.query('SELECT * FROM SUBSTATION WHERE substation_name = ?', [id]);
    res.json({
      message: 'Substation updated successfully.',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/substations/:id
 * Delete a substation (fails with 409 if referenced by POWER_GRID_FEED)
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const id = decodeURIComponent(req.params.id);
    const [existing] = await pool.query('SELECT * FROM SUBSTATION WHERE substation_name = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: `Substation '${id}' not found.` });
    }

    // Check if referenced by POWER_GRID_FEED
    const [feeds] = await pool.query('SELECT COUNT(*) AS count FROM POWER_GRID_FEED WHERE substation_name = ?', [id]);
    if (feeds[0].count > 0) {
      return res.status(409).json({
        error: `Cannot delete substation '${id}' because ${feeds[0].count} power grid feed(s) reference it.`
      });
    }

    await pool.query('DELETE FROM SUBSTATION WHERE substation_name = ?', [id]);
    res.json({ message: `Substation '${id}' deleted successfully.` });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
