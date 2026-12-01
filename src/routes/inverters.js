const express = require('express');
const { pool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { validateInverter } = require('../utils/validators');

const router = express.Router();

router.use(requireAuth);

/**
 * GET /api/inverters
 * List all inverters (includes array_location join)
 */
router.get('/', async (req, res, next) => {
  try {
    const query = `
      SELECT inv.*, sa.array_location
      FROM INVERTER inv
      JOIN SOLAR_ARRAY sa ON inv.array_id = sa.array_id
      ORDER BY inv.inverter_id ASC;
    `;
    const [rows] = await pool.query(query);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/inverters/:id
 * Retrieve a single inverter
 */
router.get('/:id', async (req, res, next) => {
  try {
    const id = decodeURIComponent(req.params.id);
    const query = `
      SELECT inv.*, sa.array_location
      FROM INVERTER inv
      JOIN SOLAR_ARRAY sa ON inv.array_id = sa.array_id
      WHERE inv.inverter_id = ?;
    `;
    const [rows] = await pool.query(query, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: `Inverter '${id}' not found.` });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/inverters
 * Create a new inverter
 */
router.post('/', async (req, res, next) => {
  try {
    const { isValid, errors } = validateInverter(req.body, false);
    if (!isValid) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const {
      inverter_id,
      array_id,
      inverter_brand,
      rated_capacity_kw,
      operational_status = 'Operational'
    } = req.body;

    const query = `
      INSERT INTO INVERTER (inverter_id, array_id, inverter_brand, rated_capacity_kw, operational_status)
      VALUES (?, ?, ?, ?, ?);
    `;
    await pool.query(query, [
      inverter_id.trim(),
      Number(array_id),
      inverter_brand.trim(),
      Number(rated_capacity_kw),
      operational_status
    ]);

    const [rows] = await pool.query('SELECT * FROM INVERTER WHERE inverter_id = ?', [inverter_id.trim()]);
    res.status(201).json({
      message: 'Inverter created successfully.',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/inverters/:id
 * Update an existing inverter
 */
router.put('/:id', async (req, res, next) => {
  try {
    const id = decodeURIComponent(req.params.id);
    const [existing] = await pool.query('SELECT * FROM INVERTER WHERE inverter_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: `Inverter '${id}' not found.` });
    }

    const { isValid, errors } = validateInverter(req.body, true);
    if (!isValid) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const current = existing[0];
    const array_id = req.body.array_id !== undefined ? Number(req.body.array_id) : current.array_id;
    const inverter_brand = req.body.inverter_brand !== undefined ? req.body.inverter_brand.trim() : current.inverter_brand;
    const rated_capacity_kw = req.body.rated_capacity_kw !== undefined ? Number(req.body.rated_capacity_kw) : current.rated_capacity_kw;
    const operational_status = req.body.operational_status !== undefined ? req.body.operational_status : current.operational_status;

    const query = `
      UPDATE INVERTER
      SET array_id = ?, inverter_brand = ?, rated_capacity_kw = ?, operational_status = ?
      WHERE inverter_id = ?;
    `;
    await pool.query(query, [array_id, inverter_brand, rated_capacity_kw, operational_status, id]);

    const [rows] = await pool.query('SELECT * FROM INVERTER WHERE inverter_id = ?', [id]);
    res.json({
      message: 'Inverter updated successfully.',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/inverters/:id
 * Delete an inverter
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const id = decodeURIComponent(req.params.id);
    const [existing] = await pool.query('SELECT * FROM INVERTER WHERE inverter_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: `Inverter '${id}' not found.` });
    }

    await pool.query('DELETE FROM INVERTER WHERE inverter_id = ?', [id]);
    res.json({ message: `Inverter '${id}' deleted successfully.` });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
