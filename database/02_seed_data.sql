-- =====================================================================
-- Renewable Solar Farm Management System
-- Initial Seed Data (02_seed_data.sql)
--
-- Initial sample data for the seven domain tables.
-- =====================================================================

USE solar_farm;

-- ---------------------------------------------------------------------
-- 1. SUBSTATION
-- ---------------------------------------------------------------------
INSERT INTO SUBSTATION (substation_name, location, voltage_kv, operational_status) VALUES
('Substation Delta', 'Mojave Grid Zone', 115, 'Operational'),
('Apex Nexus Link', 'Sonoran Grid Zone', 230, 'Operational'),
('Substation Gamma', 'High Desert Grid', 115, 'Maintenance'),
('West Valley Hub', 'Valley Flatlands', 230, 'Operational'),
('Coastal Station', 'Mesa Coastal Zone', 115, 'Standby');

-- ---------------------------------------------------------------------
-- 2. SOLAR_ARRAY
-- ---------------------------------------------------------------------
INSERT INTO SOLAR_ARRAY (array_id, array_location, inverter_brand, panel_count) VALUES
(7201, 'Mojave Sector East', 'InvenTech', 45000),
(7202, 'Sonoran Plains', 'PowerSync', 62000),
(7203, 'High Desert North', 'InvenTech', 28000),
(7204, 'Valley Flatlands', 'DeltaGrid', 35000),
(7205, 'Mesa Crest', 'PowerSync', 19000);

-- ---------------------------------------------------------------------
-- 3. POWER_GRID_FEED
-- ---------------------------------------------------------------------
INSERT INTO POWER_GRID_FEED (feed_id, substation_name, line_voltage_kv, megawatt_output_hr, array_id) VALUES
('FED-901', 'Substation Delta', 115, 22.50, 7202),
('FED-902', 'Apex Nexus Link', 230, 14.00, 7201),
('FED-903', 'Substation Gamma', 115, 8.50, 7203),
('FED-904', 'West Valley Hub', 230, 11.20, 7204),
('FED-905', 'Apex Nexus Link', 230, 24.80, 7205);

-- ---------------------------------------------------------------------
-- 4. SOLAR_PANEL
-- ---------------------------------------------------------------------
INSERT INTO SOLAR_PANEL (panel_id, array_id, panel_model, rated_watt, installation_date, panel_status) VALUES
('PAN-1001', 7201, 'SunMax-450', 450, '2024-01-15', 'Active'),
('PAN-1002', 7202, 'HelioPro-550', 550, '2024-02-20', 'Active'),
('PAN-1003', 7203, 'SunMax-450', 450, '2023-11-10', 'Active'),
('PAN-1004', 7204, 'VoltRay-500', 500, '2024-03-05', 'Maintenance'),
('PAN-1005', 7205, 'HelioPro-550', 550, '2024-04-12', 'Active');

-- ---------------------------------------------------------------------
-- 5. INVERTER
-- ---------------------------------------------------------------------
INSERT INTO INVERTER (inverter_id, array_id, inverter_brand, rated_capacity_kw, operational_status) VALUES
('INV-501', 7201, 'InvenTech', 5000.00, 'Operational'),
('INV-502', 7202, 'PowerSync', 6000.00, 'Operational'),
('INV-503', 7203, 'InvenTech', 3500.00, 'Operational'),
('INV-504', 7204, 'DeltaGrid', 4000.00, 'Maintenance'),
('INV-505', 7205, 'PowerSync', 2500.00, 'Standby');

-- ---------------------------------------------------------------------
-- 6. MAINTENANCE_RECORD
-- ---------------------------------------------------------------------
INSERT INTO MAINTENANCE_RECORD (maintenance_id, feed_id, maintenance_date, maintenance_type, cost, technician_name) VALUES
('MNT-001', 'FED-902', '2026-01-12', 'Panel Inspection', 1250.00, 'Arun Kumar'),
('MNT-002', 'FED-901', '2026-02-21', 'Inverter Service', 950.00, 'Priya Shah'),
('MNT-003', 'FED-903', '2026-03-09', 'Cleaning', 850.00, 'Rahul Dev'),
('MNT-004', 'FED-904', '2026-04-11', 'Wiring Repair', 1750.00, 'Meera Nair'),
('MNT-005', 'FED-905', '2026-05-16', 'Preventive Check', 1100.00, 'Vikram Rao');

-- ---------------------------------------------------------------------
-- 7. ENERGY_READING
-- ---------------------------------------------------------------------
INSERT INTO ENERGY_READING (reading_id, array_id, reading_date, energy_produced_mwh, irradiance) VALUES
('ER-001', 7201, '2026-06-01', 22.50, 780.00),
('ER-002', 7202, '2026-06-01', 31.80, 820.00),
('ER-003', 7203, '2026-06-01', 14.20, 760.00),
('ER-004', 7204, '2026-06-01', 18.60, 805.00),
('ER-005', 7205, '2026-06-01', 11.40, 790.00);

