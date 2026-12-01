const express = require('express');
const { pool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { validateEnergyReading } = require('../utils/validators');

const router = express.Router();

router.use(requireAuth);

/**
 * GET /api/energy
 * List all energy readings (joined with solar array location)
 */
router.get('/', async (req, res, next) => {
  try {
    const query = `
      SELECT er.*, sa.array_location
      FROM ENERGY_READING er
      JOIN SOLAR_ARRAY sa ON er.array_id = sa.array_id
      ORDER BY er.reading_date DESC, er.reading_id ASC;
    `;
    const [rows] = await pool.query(query);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/energy/:id
 * Retrieve a single energy reading
 */
router.get('/:id', async (req, res, next) => {
  try {
    const id = decodeURIComponent(req.params.id);
    const query = `
      SELECT er.*, sa.array_location
      FROM ENERGY_READING er
      JOIN SOLAR_ARRAY sa ON er.array_id = sa.array_id
      WHERE er.reading_id = ?;
    `;
    const [rows] = await pool.query(query, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: `Energy Reading '${id}' not found.` });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/energy
 * Create a new energy reading
 */
router.post('/', async (req, res, next) => {
  try {
    const { isValid, errors } = validateEnergyReading(req.body, false);
    if (!isValid) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const {
      reading_id,
      array_id,
      reading_date,
      energy_produced_mwh,
      irradiance
    } = req.body;

    const query = `
      INSERT INTO ENERGY_READING (reading_id, array_id, reading_date, energy_produced_mwh, irradiance)
      VALUES (?, ?, ?, ?, ?);
    `;
    await pool.query(query, [
      reading_id.trim(),
      Number(array_id),
      reading_date,
      Number(energy_produced_mwh),
      Number(irradiance)
    ]);

    const [rows] = await pool.query('SELECT * FROM ENERGY_READING WHERE reading_id = ?', [reading_id.trim()]);
    res.status(201).json({
      message: 'Energy Reading created successfully.',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/energy/:id
 * Update an existing energy reading
 */
router.put('/:id', async (req, res, next) => {
  try {
    const id = decodeURIComponent(req.params.id);
    const [existing] = await pool.query('SELECT * FROM ENERGY_READING WHERE reading_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: `Energy Reading '${id}' not found.` });
    }

    const { isValid, errors } = validateEnergyReading(req.body, true);
    if (!isValid) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const current = existing[0];
    const array_id = req.body.array_id !== undefined ? Number(req.body.array_id) : current.array_id;
    const reading_date = req.body.reading_date !== undefined ? req.body.reading_date : current.reading_date;
    const energy_produced_mwh = req.body.energy_produced_mwh !== undefined ? Number(req.body.energy_produced_mwh) : current.energy_produced_mwh;
    const irradiance = req.body.irradiance !== undefined ? Number(req.body.irradiance) : current.irradiance;

    const query = `
      UPDATE ENERGY_READING
      SET array_id = ?, reading_date = ?, energy_produced_mwh = ?, irradiance = ?
      WHERE reading_id = ?;
    `;
    await pool.query(query, [array_id, reading_date, energy_produced_mwh, irradiance, id]);

    const [rows] = await pool.query('SELECT * FROM ENERGY_READING WHERE reading_id = ?', [id]);
    res.json({
      message: 'Energy Reading updated successfully.',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/energy/:id
 * Delete an energy reading
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const id = decodeURIComponent(req.params.id);
    const [existing] = await pool.query('SELECT * FROM ENERGY_READING WHERE reading_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: `Energy Reading '${id}' not found.` });
    }

    await pool.query('DELETE FROM ENERGY_READING WHERE reading_id = ?', [id]);
    res.json({ message: `Energy Reading '${id}' deleted successfully.` });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
