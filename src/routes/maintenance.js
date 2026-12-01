const express = require('express');
const { pool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { validateMaintenanceRecord } = require('../utils/validators');

const router = express.Router();

router.use(requireAuth);

/**
 * GET /api/maintenance
 * List all maintenance records (joined with power grid feed and substation)
 */
router.get('/', async (req, res, next) => {
  try {
    const query = `
      SELECT mr.*, pgf.substation_name, pgf.line_voltage_kv
      FROM MAINTENANCE_RECORD mr
      JOIN POWER_GRID_FEED pgf ON mr.feed_id = pgf.feed_id
      ORDER BY mr.maintenance_date DESC, mr.maintenance_id ASC;
    `;
    const [rows] = await pool.query(query);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/maintenance/:id
 * Retrieve a single maintenance record
 */
router.get('/:id', async (req, res, next) => {
  try {
    const id = decodeURIComponent(req.params.id);
    const query = `
      SELECT mr.*, pgf.substation_name, pgf.line_voltage_kv
      FROM MAINTENANCE_RECORD mr
      JOIN POWER_GRID_FEED pgf ON mr.feed_id = pgf.feed_id
      WHERE mr.maintenance_id = ?;
    `;
    const [rows] = await pool.query(query, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: `Maintenance Record '${id}' not found.` });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/maintenance
 * Create a new maintenance record
 */
router.post('/', async (req, res, next) => {
  try {
    const { isValid, errors } = validateMaintenanceRecord(req.body, false);
    if (!isValid) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const {
      maintenance_id,
      feed_id,
      maintenance_date,
      maintenance_type,
      cost,
      technician_name
    } = req.body;

    const query = `
      INSERT INTO MAINTENANCE_RECORD (maintenance_id, feed_id, maintenance_date, maintenance_type, cost, technician_name)
      VALUES (?, ?, ?, ?, ?, ?);
    `;
    await pool.query(query, [
      maintenance_id.trim(),
      feed_id.trim(),
      maintenance_date,
      maintenance_type.trim(),
      Number(cost),
      technician_name.trim()
    ]);

    const [rows] = await pool.query('SELECT * FROM MAINTENANCE_RECORD WHERE maintenance_id = ?', [maintenance_id.trim()]);
    res.status(201).json({
      message: 'Maintenance Record created successfully.',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/maintenance/:id
 * Update an existing maintenance record
 */
router.put('/:id', async (req, res, next) => {
  try {
    const id = decodeURIComponent(req.params.id);
    const [existing] = await pool.query('SELECT * FROM MAINTENANCE_RECORD WHERE maintenance_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: `Maintenance Record '${id}' not found.` });
    }

    const { isValid, errors } = validateMaintenanceRecord(req.body, true);
    if (!isValid) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const current = existing[0];
    const feed_id = req.body.feed_id !== undefined ? req.body.feed_id.trim() : current.feed_id;
    const maintenance_date = req.body.maintenance_date !== undefined ? req.body.maintenance_date : current.maintenance_date;
    const maintenance_type = req.body.maintenance_type !== undefined ? req.body.maintenance_type.trim() : current.maintenance_type;
    const cost = req.body.cost !== undefined ? Number(req.body.cost) : current.cost;
    const technician_name = req.body.technician_name !== undefined ? req.body.technician_name.trim() : current.technician_name;

    const query = `
      UPDATE MAINTENANCE_RECORD
      SET feed_id = ?, maintenance_date = ?, maintenance_type = ?, cost = ?, technician_name = ?
      WHERE maintenance_id = ?;
    `;
    await pool.query(query, [feed_id, maintenance_date, maintenance_type, cost, technician_name, id]);

    const [rows] = await pool.query('SELECT * FROM MAINTENANCE_RECORD WHERE maintenance_id = ?', [id]);
    res.json({
      message: 'Maintenance Record updated successfully.',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/maintenance/:id
 * Delete a maintenance record
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const id = decodeURIComponent(req.params.id);
    const [existing] = await pool.query('SELECT * FROM MAINTENANCE_RECORD WHERE maintenance_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: `Maintenance Record '${id}' not found.` });
    }

    await pool.query('DELETE FROM MAINTENANCE_RECORD WHERE maintenance_id = ?', [id]);
    res.json({ message: `Maintenance Record '${id}' deleted successfully.` });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
