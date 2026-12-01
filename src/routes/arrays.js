const express = require('express');
const { pool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { validateSolarArray } = require('../utils/validators');

const router = express.Router();

router.use(requireAuth);

/**
 * GET /api/arrays
 * List all solar arrays
 */
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM SOLAR_ARRAY ORDER BY array_id ASC');
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/arrays/:id
 * Retrieve a single solar array
 */
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Array ID must be a valid number.' });
    }

    const [rows] = await pool.query('SELECT * FROM SOLAR_ARRAY WHERE array_id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: `Solar Array '${id}' not found.` });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/arrays
 * Create a new solar array
 */
router.post('/', async (req, res, next) => {
  try {
    const { isValid, errors } = validateSolarArray(req.body, false);
    if (!isValid) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const {
      array_id,
      array_location,
      inverter_brand,
      panel_count
    } = req.body;

    const query = `
      INSERT INTO SOLAR_ARRAY (array_id, array_location, inverter_brand, panel_count)
      VALUES (?, ?, ?, ?);
    `;
    await pool.query(query, [Number(array_id), array_location.trim(), inverter_brand.trim(), Number(panel_count)]);

    const [rows] = await pool.query('SELECT * FROM SOLAR_ARRAY WHERE array_id = ?', [Number(array_id)]);
    res.status(201).json({
      message: 'Solar Array created successfully.',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/arrays/:id
 * Update an existing solar array
 */
router.put('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Array ID must be a valid number.' });
    }

    const [existing] = await pool.query('SELECT * FROM SOLAR_ARRAY WHERE array_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: `Solar Array '${id}' not found.` });
    }

    const { isValid, errors } = validateSolarArray(req.body, true);
    if (!isValid) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const current = existing[0];
    const array_location = req.body.array_location !== undefined ? req.body.array_location.trim() : current.array_location;
    const inverter_brand = req.body.inverter_brand !== undefined ? req.body.inverter_brand.trim() : current.inverter_brand;
    const panel_count = req.body.panel_count !== undefined ? Number(req.body.panel_count) : current.panel_count;

    const query = `
      UPDATE SOLAR_ARRAY
      SET array_location = ?, inverter_brand = ?, panel_count = ?
      WHERE array_id = ?;
    `;
    await pool.query(query, [array_location, inverter_brand, panel_count, id]);

    const [rows] = await pool.query('SELECT * FROM SOLAR_ARRAY WHERE array_id = ?', [id]);
    res.json({
      message: 'Solar Array updated successfully.',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/arrays/:id
 * Delete a solar array (checks all four child entities first)
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Array ID must be a valid number.' });
    }

    const [existing] = await pool.query('SELECT * FROM SOLAR_ARRAY WHERE array_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: `Solar Array '${id}' not found.` });
    }

    // Check dependent records in POWER_GRID_FEED, SOLAR_PANEL, INVERTER, and ENERGY_READING
    const [[feedCount]] = await pool.query('SELECT COUNT(*) AS count FROM POWER_GRID_FEED WHERE array_id = ?', [id]);
    const [[panelCount]] = await pool.query('SELECT COUNT(*) AS count FROM SOLAR_PANEL WHERE array_id = ?', [id]);
    const [[inverterCount]] = await pool.query('SELECT COUNT(*) AS count FROM INVERTER WHERE array_id = ?', [id]);
    const [[energyCount]] = await pool.query('SELECT COUNT(*) AS count FROM ENERGY_READING WHERE array_id = ?', [id]);

    const totalRefs = feedCount.count + panelCount.count + inverterCount.count + energyCount.count;
    if (totalRefs > 0) {
      const dependencies = [];
      if (feedCount.count > 0) dependencies.push(`${feedCount.count} grid feed(s)`);
      if (panelCount.count > 0) dependencies.push(`${panelCount.count} solar panel(s)`);
      if (inverterCount.count > 0) dependencies.push(`${inverterCount.count} inverter(s)`);
      if (energyCount.count > 0) dependencies.push(`${energyCount.count} energy reading(s)`);

      return res.status(409).json({
        error: `Cannot delete Solar Array '${id}' because dependent records exist: ${dependencies.join(', ')}.`
      });
    }

    await pool.query('DELETE FROM SOLAR_ARRAY WHERE array_id = ?', [id]);
    res.json({ message: `Solar Array '${id}' deleted successfully.` });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
