const express = require('express');
const { pool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Protect all dashboard endpoints behind administrator authentication
router.use(requireAuth);

/**
 * GET /api/dashboard/summary
 * Returns counts for all seven domain entities queried directly from MySQL
 */
router.get('/summary', async (req, res, next) => {
  try {
    const query = `
      SELECT 'substations' AS entity, COUNT(*) AS count FROM SUBSTATION
      UNION ALL SELECT 'arrays', COUNT(*) FROM SOLAR_ARRAY
      UNION ALL SELECT 'feeds', COUNT(*) FROM POWER_GRID_FEED
      UNION ALL SELECT 'panels', COUNT(*) FROM SOLAR_PANEL
      UNION ALL SELECT 'inverters', COUNT(*) FROM INVERTER
      UNION ALL SELECT 'maintenance', COUNT(*) FROM MAINTENANCE_RECORD
      UNION ALL SELECT 'energy', COUNT(*) FROM ENERGY_READING;
    `;
    const [rows] = await pool.query(query);

    const counts = {};
    rows.forEach(r => {
      counts[r.entity] = Number(r.count);
    });

    res.json({ counts });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/dashboard/energy
 * Returns aggregated energy stats and recent energy readings
 */
router.get('/energy', async (req, res, next) => {
  try {
    const statsQuery = `
      SELECT 
        COUNT(*) AS total_readings,
        COALESCE(SUM(energy_produced_mwh), 0) AS total_energy_mwh,
        COALESCE(AVG(energy_produced_mwh), 0) AS avg_energy_mwh,
        COALESCE(AVG(irradiance), 0) AS avg_irradiance
      FROM ENERGY_READING;
    `;
    const [statsRows] = await pool.query(statsQuery);

    const recentQuery = `
      SELECT er.*, sa.array_location
      FROM ENERGY_READING er
      JOIN SOLAR_ARRAY sa ON er.array_id = sa.array_id
      ORDER BY er.reading_date DESC, er.reading_id DESC
      LIMIT 5;
    `;
    const [recentRows] = await pool.query(recentQuery);

    const stats = statsRows[0] || {};
    res.json({
      totalReadings: Number(stats.total_readings || 0),
      totalEnergyMwh: Number(Number(stats.total_energy_mwh || 0).toFixed(2)),
      avgEnergyMwh: Number(Number(stats.avg_energy_mwh || 0).toFixed(2)),
      avgIrradiance: Number(Number(stats.avg_irradiance || 0).toFixed(2)),
      recentReadings: recentRows
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/dashboard/maintenance
 * Returns maintenance expense aggregates and recent maintenance logs
 */
router.get('/maintenance', async (req, res, next) => {
  try {
    const statsQuery = `
      SELECT 
        COUNT(*) AS total_records,
        COALESCE(SUM(cost), 0) AS total_cost,
        COALESCE(AVG(cost), 0) AS avg_cost
      FROM MAINTENANCE_RECORD;
    `;
    const [statsRows] = await pool.query(statsQuery);

    const recentQuery = `
      SELECT mr.*, pgf.substation_name, pgf.line_voltage_kv
      FROM MAINTENANCE_RECORD mr
      JOIN POWER_GRID_FEED pgf ON mr.feed_id = pgf.feed_id
      ORDER BY mr.maintenance_date DESC, mr.maintenance_id DESC
      LIMIT 5;
    `;
    const [recentRows] = await pool.query(recentQuery);

    const stats = statsRows[0] || {};
    res.json({
      totalRecords: Number(stats.total_records || 0),
      totalCost: Number(Number(stats.total_cost || 0).toFixed(2)),
      avgCost: Number(Number(stats.avg_cost || 0).toFixed(2)),
      recentMaintenance: recentRows
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
