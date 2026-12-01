const express = require('express');
const { pool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { validatePowerGridFeed } = require('../utils/validators');

const router = express.Router();

router.use(requireAuth);

/**
 * GET /api/feeds
 * List all power grid feeds
 */
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM POWER_GRID_FEED ORDER BY feed_id ASC');
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/feeds/:id
 * Retrieve a single power grid feed
 */
router.get('/:id', async (req, res, next) => {
  try {
    const id = decodeURIComponent(req.params.id);
    const [rows] = await pool.query('SELECT * FROM POWER_GRID_FEED WHERE feed_id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: `Power Grid Feed '${id}' not found.` });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/feeds
 * Create a new power grid feed
 */
router.post('/', async (req, res, next) => {
  try {
    const { isValid, errors } = validatePowerGridFeed(req.body, false);
    if (!isValid) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const {
      feed_id,
      substation_name,
      line_voltage_kv,
      megawatt_output_hr,
      array_id
    } = req.body;

    // Check if array_id is already assigned to another feed (1:1 constraint pre-check)
    const [existingArrayFeed] = await pool.query('SELECT feed_id FROM POWER_GRID_FEED WHERE array_id = ?', [Number(array_id)]);
    if (existingArrayFeed.length > 0) {
      return res.status(409).json({
        error: `Solar Array '${array_id}' is already connected to feed '${existingArrayFeed[0].feed_id}'. Feeds have a strict 1:1 relationship with solar arrays.`
      });
    }

    const query = `
      INSERT INTO POWER_GRID_FEED (feed_id, substation_name, line_voltage_kv, megawatt_output_hr, array_id)
      VALUES (?, ?, ?, ?, ?);
    `;
    await pool.query(query, [
      feed_id.trim(),
      substation_name.trim(),
      Number(line_voltage_kv),
      Number(megawatt_output_hr),
      Number(array_id)
    ]);

    const [rows] = await pool.query('SELECT * FROM POWER_GRID_FEED WHERE feed_id = ?', [feed_id.trim()]);
    res.status(201).json({
      message: 'Power Grid Feed created successfully.',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/feeds/:id
 * Update an existing power grid feed
 */
router.put('/:id', async (req, res, next) => {
  try {
    const id = decodeURIComponent(req.params.id);
    const [existing] = await pool.query('SELECT * FROM POWER_GRID_FEED WHERE feed_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: `Power Grid Feed '${id}' not found.` });
    }

    const { isValid, errors } = validatePowerGridFeed(req.body, true);
    if (!isValid) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const current = existing[0];
    const substation_name = req.body.substation_name !== undefined ? req.body.substation_name.trim() : current.substation_name;
    const line_voltage_kv = req.body.line_voltage_kv !== undefined ? Number(req.body.line_voltage_kv) : current.line_voltage_kv;
    const megawatt_output_hr = req.body.megawatt_output_hr !== undefined ? Number(req.body.megawatt_output_hr) : current.megawatt_output_hr;
    const array_id = req.body.array_id !== undefined ? Number(req.body.array_id) : current.array_id;

    // Check if new array_id conflicts with another feed
    if (array_id !== current.array_id) {
      const [otherFeed] = await pool.query('SELECT feed_id FROM POWER_GRID_FEED WHERE array_id = ? AND feed_id != ?', [array_id, id]);
      if (otherFeed.length > 0) {
        return res.status(409).json({
          error: `Solar Array '${array_id}' is already connected to feed '${otherFeed[0].feed_id}'. Feeds have a strict 1:1 relationship with solar arrays.`
        });
      }
    }

    const query = `
      UPDATE POWER_GRID_FEED
      SET substation_name = ?, line_voltage_kv = ?, megawatt_output_hr = ?, array_id = ?
      WHERE feed_id = ?;
    `;
    await pool.query(query, [substation_name, line_voltage_kv, megawatt_output_hr, array_id, id]);

    const [rows] = await pool.query('SELECT * FROM POWER_GRID_FEED WHERE feed_id = ?', [id]);
    res.json({
      message: 'Power Grid Feed updated successfully.',
      data: rows[0]
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/feeds/:id
 * Delete a power grid feed (fails with 409 if maintenance records depend on it)
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const id = decodeURIComponent(req.params.id);
    const [existing] = await pool.query('SELECT * FROM POWER_GRID_FEED WHERE feed_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: `Power Grid Feed '${id}' not found.` });
    }

    // Check maintenance records referencing this feed
    const [maintenance] = await pool.query('SELECT COUNT(*) AS count FROM MAINTENANCE_RECORD WHERE feed_id = ?', [id]);
    if (maintenance[0].count > 0) {
      return res.status(409).json({
        error: `Cannot delete power grid feed '${id}' because ${maintenance[0].count} maintenance record(s) reference it.`
      });
    }

    await pool.query('DELETE FROM POWER_GRID_FEED WHERE feed_id = ?', [id]);
    res.json({ message: `Power Grid Feed '${id}' deleted successfully.` });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
