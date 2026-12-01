const test = require('node:test');
const assert = require('node:assert/strict');
const {
  isValidDate,
  validateSubstation,
  validateSolarArray,
  validatePowerGridFeed,
  validateSolarPanel,
  validateInverter,
  validateMaintenanceRecord,
  validateEnergyReading
} = require('../src/utils/validators');

test('Date validator', () => {
  assert.equal(isValidDate('2026-06-01'), true);
  assert.equal(isValidDate('2024-02-29'), true); // Leap year
  assert.equal(isValidDate('2023-02-29'), false); // Invalid leap day
  assert.equal(isValidDate('invalid-date'), false);
  assert.equal(isValidDate('01-06-2026'), false);
});

test('Substation validator accepts valid submission data', () => {
  const valid = {
    substation_name: 'Substation Delta',
    location: 'Mojave Grid Zone',
    voltage_kv: 115,
    operational_status: 'Operational'
  };
  const result = validateSubstation(valid);
  assert.equal(result.isValid, true);
  assert.equal(result.errors.length, 0);
});

test('Substation validator enforces 100 character location limit', () => {
  const exactly100 = {
    substation_name: 'Substation 100',
    location: 'A'.repeat(100),
    voltage_kv: 115,
    operational_status: 'Operational'
  };
  assert.equal(validateSubstation(exactly100).isValid, true);

  const exceeds100 = {
    substation_name: 'Substation 101',
    location: 'A'.repeat(101),
    voltage_kv: 115,
    operational_status: 'Operational'
  };
  const result = validateSubstation(exceeds100);
  assert.equal(result.isValid, false);
  assert.ok(result.errors.some(e => e.includes('location cannot exceed 100 characters')));
});

test('Substation validator rejects invalid voltage and status', () => {
  const invalid = {
    substation_name: 'Substation X',
    location: 'Unknown Zone',
    voltage_kv: 500, // Invalid voltage (must be 115, 230, or 400)
    operational_status: 'Offline' // Invalid status
  };
  const result = validateSubstation(invalid);
  assert.equal(result.isValid, false);
  assert.ok(result.errors.some(e => e.includes('voltage_kv')));
  assert.ok(result.errors.some(e => e.includes('operational_status')));
});

test('Solar Array validator accepts valid submission data', () => {
  const valid = {
    array_id: 7201,
    array_location: 'Mojave Sector East',
    inverter_brand: 'InvenTech',
    panel_count: 45000
  };
  const result = validateSolarArray(valid);
  assert.equal(result.isValid, true);
});

test('Solar Array validator rejects non-positive panel count', () => {
  const invalid = {
    array_id: 7201,
    array_location: 'Sector A',
    inverter_brand: 'Brand',
    panel_count: 0 // Must be > 0
  };
  const result = validateSolarArray(invalid);
  assert.equal(result.isValid, false);
  assert.ok(result.errors.some(e => e.includes('panel_count')));
});

test('Power Grid Feed validator enforces required fields and voltages', () => {
  const valid = {
    feed_id: 'FED-901',
    substation_name: 'Substation Delta',
    line_voltage_kv: 115,
    megawatt_output_hr: 22.50,
    array_id: 7202
  };
  assert.equal(validatePowerGridFeed(valid).isValid, true);

  const invalid = {
    feed_id: 'FED-901',
    substation_name: 'Substation Delta',
    line_voltage_kv: 100, // Invalid
    megawatt_output_hr: -5, // Negative
    array_id: 7202
  };
  const result = validatePowerGridFeed(invalid);
  assert.equal(result.isValid, false);
  assert.ok(result.errors.length >= 2);
});

test('Solar Panel validator enforces positive wattage and active/maintenance status', () => {
  const valid = {
    panel_id: 'PAN-1001',
    array_id: 7201,
    panel_model: 'SunMax-450',
    rated_watt: 450,
    installation_date: '2024-01-15',
    panel_status: 'Active'
  };
  assert.equal(validateSolarPanel(valid).isValid, true);

  const invalid = {
    panel_id: 'PAN-1001',
    array_id: 7201,
    panel_model: 'SunMax-450',
    rated_watt: -450,
    installation_date: 'not-a-date',
    panel_status: 'Damaged' // Not in Active, Maintenance, Inactive
  };
  const result = validateSolarPanel(invalid);
  assert.equal(result.isValid, false);
  assert.equal(result.errors.length, 3);
});

test('Inverter validator enforces positive capacity and valid status', () => {
  const valid = {
    inverter_id: 'INV-501',
    array_id: 7201,
    inverter_brand: 'InvenTech',
    rated_capacity_kw: 5000.00,
    operational_status: 'Operational'
  };
  assert.equal(validateInverter(valid).isValid, true);

  const invalid = {
    inverter_id: 'INV-501',
    array_id: 7201,
    inverter_brand: 'InvenTech',
    rated_capacity_kw: 0,
    operational_status: 'Broken'
  };
  assert.equal(validateInverter(invalid).isValid, false);
});

test('Maintenance Record validator requires feed_id', () => {
  const valid = {
    maintenance_id: 'MNT-001',
    feed_id: 'FED-902',
    maintenance_date: '2026-01-12',
    maintenance_type: 'Panel Inspection',
    cost: 1250.00,
    technician_name: 'Arun Kumar'
  };
  assert.equal(validateMaintenanceRecord(valid).isValid, true);

  const missingFeed = {
    maintenance_id: 'MNT-001',
    maintenance_date: '2026-01-12',
    maintenance_type: 'Panel Inspection',
    cost: 1250.00,
    technician_name: 'Arun Kumar'
  };
  const result = validateMaintenanceRecord(missingFeed);
  assert.equal(result.isValid, false);
  assert.ok(result.errors.some(e => e.includes('feed_id')));
});

test('Energy Reading validator enforces positive energy produced and irradiance', () => {
  const valid = {
    reading_id: 'ER-001',
    array_id: 7201,
    reading_date: '2026-06-01',
    energy_produced_mwh: 22.50,
    irradiance: 780.00
  };
  assert.equal(validateEnergyReading(valid).isValid, true);

  const negative = {
    reading_id: 'ER-001',
    array_id: 7201,
    reading_date: '2026-06-01',
    energy_produced_mwh: -10,
    irradiance: -5
  };
  assert.equal(validateEnergyReading(negative).isValid, false);
});
