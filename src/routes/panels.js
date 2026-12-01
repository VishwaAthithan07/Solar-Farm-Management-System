const express = require('express');
const { pool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { validateSolarPanel } = require('../utils/validators');

const router = express.Router();

router.use(requireAuth);

/**
 * GET /api/panels
 * List all solar panels (includes array_location join for rich presentation)
 */
router.get('/', async (req, res, next) => {
  try {
    const query = `
      SELECT sp.*, sa.array_location
      FROM SOLAR_PANEL sp
      JOIN SOLAR_ARRAY sa ON sp.array_id = sa.array_id
      ORDER BY sp.panel_id ASC;
    `;
    const [rows] = await pool.query(query);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/panels/:id
 * Retrieve a single solar panel
 */
router.get('/:id', async (req, res, next) => {
  try {
    const id = decodeURIComponent(req.params.id);
    const query = `
      SELECT sp.*, sa.array_location
      FROM SOLAR_PANEL sp
      JOIN SOLAR_ARRAY sa ON sp.array_id = sa.array_id
      WHERE sp.panel_id = ?;
    `;
    const [rows] = await pool.query(query, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: `Solar Panel '${id}' not found.` });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/panels
 * Create a new solar panel
 */
router.post('/', async (req, res, next) => {
  try {
    const { isValid, errors } = validateSolarPanel(req.body, false);
    if (!isValid) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const {
      panel_id,
      array_id,
      panel_model,
      rated_watt,
      installation_date,
      panel_status = 'Active'
    } = req.body;

    const query = `
      INSERT INTO SOLAR_PANEL (panel_id, array_id, panel_model, rated_watt, installation_date, panel_status)
      VALUES (?, ?, ?, ?, ?, ?);
    `;
    await pool.query(query, [
      panel_id.trim(),
      Number(array_id),
      panel_model.trim(),
      Number(rated_watt),
      installation_date,
      panel_status
    ]);

    const [rows] = await pool.query('SELECT * FROM SOLAR_PANEL WHERE panel_id = ?', [panel_id.trim()]);
    res.status(201).json({
      message: 'Solar Panel created successfully.',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/panels/:id
 * Update an existing solar panel
 */
router.put('/:id', async (req, res, next) => {
  try {
    const id = decodeURIComponent(req.params.id);
    const [existing] = await pool.query('SELECT * FROM SOLAR_PANEL WHERE panel_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: `Solar Panel '${id}' not found.` });
    }

    const { isValid, errors } = validateSolarPanel(req.body, true);
    if (!isValid) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const current = existing[0];
    const array_id = req.body.array_id !== undefined ? Number(req.body.array_id) : current.array_id;
    const panel_model = req.body.panel_model !== undefined ? req.body.panel_model.trim() : current.panel_model;
    const rated_watt = req.body.rated_watt !== undefined ? Number(req.body.rated_watt) : current.rated_watt;
    const installation_date = req.body.installation_date !== undefined ? req.body.installation_date : current.installation_date;
    const panel_status = req.body.panel_status !== undefined ? req.body.panel_status : current.panel_status;

    const query = `
      UPDATE SOLAR_PANEL
      SET array_id = ?, panel_model = ?, rated_watt = ?, installation_date = ?, panel_status = ?
      WHERE panel_id = ?;
    `;
    await pool.query(query, [array_id, panel_model, rated_watt, installation_date, panel_status, id]);

    const [rows] = await pool.query('SELECT * FROM SOLAR_PANEL WHERE panel_id = ?', [id]);
    res.json({
      message: 'Solar Panel updated successfully.',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/panels/:id
 * Delete a solar panel
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const id = decodeURIComponent(req.params.id);
    const [existing] = await pool.query('SELECT * FROM SOLAR_PANEL WHERE panel_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: `Solar Panel '${id}' not found.` });
    }

    await pool.query('DELETE FROM SOLAR_PANEL WHERE panel_id = ?', [id]);
    res.json({ message: `Solar Panel '${id}' deleted successfully.` });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
