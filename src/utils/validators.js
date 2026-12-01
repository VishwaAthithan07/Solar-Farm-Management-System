/**
 * Schema-Driven Server-Side Request Validators
 * 
 * Validates request payloads strictly against database constraints
 * before sending parameterized SQL queries to MySQL.
 */

function isValidDate(dateStr) {
  if (typeof dateStr !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const d = new Date(dateStr);
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === dateStr;
}

function validateSubstation(data, isUpdate = false) {
  const errors = [];
  if (!isUpdate) {
    if (!data.substation_name || typeof data.substation_name !== 'string' || data.substation_name.trim().length === 0) {
      errors.push('substation_name is required.');
    } else if (data.substation_name.length > 50) {
      errors.push('substation_name cannot exceed 50 characters.');
    }
  }

  if (data.location !== undefined) {
    if (typeof data.location !== 'string' || data.location.trim().length === 0) {
      errors.push('location is required.');
    } else if (data.location.length > 100) {
      errors.push('location cannot exceed 100 characters.');
    }
  } else if (!isUpdate) {
    errors.push('location is required.');
  }

  if (data.voltage_kv !== undefined) {
    const v = Number(data.voltage_kv);
    if (![115, 230, 400].includes(v)) {
      errors.push('voltage_kv must be one of 115, 230, or 400.');
    }
  } else if (!isUpdate) {
    errors.push('voltage_kv is required.');
  }

  if (data.operational_status !== undefined) {
    if (!['Operational', 'Maintenance', 'Standby'].includes(data.operational_status)) {
      errors.push('operational_status must be Operational, Maintenance, or Standby.');
    }
  }

  return { isValid: errors.length === 0, errors };
}

function validateSolarArray(data, isUpdate = false) {
  const errors = [];
  if (!isUpdate) {
    if (data.array_id === undefined || data.array_id === null || isNaN(Number(data.array_id))) {
      errors.push('array_id must be a valid integer.');
    } else if (!Number.isInteger(Number(data.array_id)) || Number(data.array_id) <= 0) {
      errors.push('array_id must be a positive integer.');
    }
  }

  if (data.array_location !== undefined) {
    if (typeof data.array_location !== 'string' || data.array_location.trim().length === 0) {
      errors.push('array_location is required.');
    } else if (data.array_location.length > 100) {
      errors.push('array_location cannot exceed 100 characters.');
    }
  } else if (!isUpdate) {
    errors.push('array_location is required.');
  }

  if (data.inverter_brand !== undefined) {
    if (typeof data.inverter_brand !== 'string' || data.inverter_brand.trim().length === 0) {
      errors.push('inverter_brand is required.');
    } else if (data.inverter_brand.length > 50) {
      errors.push('inverter_brand cannot exceed 50 characters.');
    }
  } else if (!isUpdate) {
    errors.push('inverter_brand is required.');
  }

  if (data.panel_count !== undefined) {
    const count = Number(data.panel_count);
    if (!Number.isInteger(count) || count <= 0) {
      errors.push('panel_count must be an integer greater than 0.');
    }
  } else if (!isUpdate) {
    errors.push('panel_count is required.');
  }

  return { isValid: errors.length === 0, errors };
}

function validatePowerGridFeed(data, isUpdate = false) {
  const errors = [];
  if (!isUpdate) {
    if (!data.feed_id || typeof data.feed_id !== 'string' || data.feed_id.trim().length === 0) {
      errors.push('feed_id is required.');
    } else if (data.feed_id.length > 20) {
      errors.push('feed_id cannot exceed 20 characters.');
    }
  }

  if (data.substation_name !== undefined) {
    if (typeof data.substation_name !== 'string' || data.substation_name.trim().length === 0) {
      errors.push('substation_name is required.');
    } else if (data.substation_name.length > 50) {
      errors.push('substation_name cannot exceed 50 characters.');
    }
  } else if (!isUpdate) {
    errors.push('substation_name is required.');
  }

  if (data.line_voltage_kv !== undefined) {
    const v = Number(data.line_voltage_kv);
    if (![115, 230, 400].includes(v)) {
      errors.push('line_voltage_kv must be one of 115, 230, or 400.');
    }
  } else if (!isUpdate) {
    errors.push('line_voltage_kv is required.');
  }

  if (data.megawatt_output_hr !== undefined) {
    const output = Number(data.megawatt_output_hr);
    if (isNaN(output) || output < 0) {
      errors.push('megawatt_output_hr must be a number greater than or equal to 0.');
    }
  } else if (!isUpdate) {
    errors.push('megawatt_output_hr is required.');
  }

  if (data.array_id !== undefined) {
    const arrId = Number(data.array_id);
    if (!Number.isInteger(arrId) || arrId <= 0) {
      errors.push('array_id must be a valid positive integer.');
    }
  } else if (!isUpdate) {
    errors.push('array_id is required.');
  }

  return { isValid: errors.length === 0, errors };
}

function validateSolarPanel(data, isUpdate = false) {
  const errors = [];
  if (!isUpdate) {
    if (!data.panel_id || typeof data.panel_id !== 'string' || data.panel_id.trim().length === 0) {
      errors.push('panel_id is required.');
    } else if (data.panel_id.length > 20) {
      errors.push('panel_id cannot exceed 20 characters.');
    }
  }

  if (data.array_id !== undefined) {
    const arrId = Number(data.array_id);
    if (!Number.isInteger(arrId) || arrId <= 0) {
      errors.push('array_id must be a valid positive integer.');
    }
  } else if (!isUpdate) {
    errors.push('array_id is required.');
  }

  if (data.panel_model !== undefined) {
    if (typeof data.panel_model !== 'string' || data.panel_model.trim().length === 0) {
      errors.push('panel_model is required.');
    } else if (data.panel_model.length > 50) {
      errors.push('panel_model cannot exceed 50 characters.');
    }
  } else if (!isUpdate) {
    errors.push('panel_model is required.');
  }

  if (data.rated_watt !== undefined) {
    const watt = Number(data.rated_watt);
    if (!Number.isInteger(watt) || watt <= 0) {
      errors.push('rated_watt must be an integer greater than 0.');
    }
  } else if (!isUpdate) {
    errors.push('rated_watt is required.');
  }

  if (data.installation_date !== undefined) {
    if (!isValidDate(data.installation_date)) {
      errors.push('installation_date must be a valid date in YYYY-MM-DD format.');
    }
  } else if (!isUpdate) {
    errors.push('installation_date is required.');
  }

  if (data.panel_status !== undefined) {
    if (!['Active', 'Maintenance', 'Inactive'].includes(data.panel_status)) {
      errors.push('panel_status must be Active, Maintenance, or Inactive.');
    }
  }

  return { isValid: errors.length === 0, errors };
}

function validateInverter(data, isUpdate = false) {
  const errors = [];
  if (!isUpdate) {
    if (!data.inverter_id || typeof data.inverter_id !== 'string' || data.inverter_id.trim().length === 0) {
      errors.push('inverter_id is required.');
    } else if (data.inverter_id.length > 20) {
      errors.push('inverter_id cannot exceed 20 characters.');
    }
  }

  if (data.array_id !== undefined) {
    const arrId = Number(data.array_id);
    if (!Number.isInteger(arrId) || arrId <= 0) {
      errors.push('array_id must be a valid positive integer.');
    }
  } else if (!isUpdate) {
    errors.push('array_id is required.');
  }

  if (data.inverter_brand !== undefined) {
    if (typeof data.inverter_brand !== 'string' || data.inverter_brand.trim().length === 0) {
      errors.push('inverter_brand is required.');
    } else if (data.inverter_brand.length > 50) {
      errors.push('inverter_brand cannot exceed 50 characters.');
    }
  } else if (!isUpdate) {
    errors.push('inverter_brand is required.');
  }

  if (data.rated_capacity_kw !== undefined) {
    const cap = Number(data.rated_capacity_kw);
    if (isNaN(cap) || cap <= 0) {
      errors.push('rated_capacity_kw must be a positive number greater than 0.');
    }
  } else if (!isUpdate) {
    errors.push('rated_capacity_kw is required.');
  }

  if (data.operational_status !== undefined) {
    if (!['Operational', 'Maintenance', 'Standby'].includes(data.operational_status)) {
      errors.push('operational_status must be Operational, Maintenance, or Standby.');
    }
  }

  return { isValid: errors.length === 0, errors };
}

function validateMaintenanceRecord(data, isUpdate = false) {
  const errors = [];
  if (!isUpdate) {
    if (!data.maintenance_id || typeof data.maintenance_id !== 'string' || data.maintenance_id.trim().length === 0) {
      errors.push('maintenance_id is required.');
    } else if (data.maintenance_id.length > 20) {
      errors.push('maintenance_id cannot exceed 20 characters.');
    }
  }

  if (data.feed_id !== undefined) {
    if (typeof data.feed_id !== 'string' || data.feed_id.trim().length === 0) {
      errors.push('feed_id is required.');
    } else if (data.feed_id.length > 20) {
      errors.push('feed_id cannot exceed 20 characters.');
    }
  } else if (!isUpdate) {
    errors.push('feed_id is required.');
  }

  if (data.maintenance_date !== undefined) {
    if (!isValidDate(data.maintenance_date)) {
      errors.push('maintenance_date must be a valid date in YYYY-MM-DD format.');
    }
  } else if (!isUpdate) {
    errors.push('maintenance_date is required.');
  }

  if (data.maintenance_type !== undefined) {
    if (typeof data.maintenance_type !== 'string' || data.maintenance_type.trim().length === 0) {
      errors.push('maintenance_type is required.');
    } else if (data.maintenance_type.length > 50) {
      errors.push('maintenance_type cannot exceed 50 characters.');
    }
  } else if (!isUpdate) {
    errors.push('maintenance_type is required.');
  }

  if (data.cost !== undefined) {
    const cost = Number(data.cost);
    if (isNaN(cost) || cost < 0) {
      errors.push('cost must be a number greater than or equal to 0.');
    }
  } else if (!isUpdate) {
    errors.push('cost is required.');
  }

  if (data.technician_name !== undefined) {
    if (typeof data.technician_name !== 'string' || data.technician_name.trim().length === 0) {
      errors.push('technician_name is required.');
    } else if (data.technician_name.length > 80) {
      errors.push('technician_name cannot exceed 80 characters.');
    }
  } else if (!isUpdate) {
    errors.push('technician_name is required.');
  }

  return { isValid: errors.length === 0, errors };
}

function validateEnergyReading(data, isUpdate = false) {
  const errors = [];
  if (!isUpdate) {
    if (!data.reading_id || typeof data.reading_id !== 'string' || data.reading_id.trim().length === 0) {
      errors.push('reading_id is required.');
    } else if (data.reading_id.length > 20) {
      errors.push('reading_id cannot exceed 20 characters.');
    }
  }

  if (data.array_id !== undefined) {
    const arrId = Number(data.array_id);
    if (!Number.isInteger(arrId) || arrId <= 0) {
      errors.push('array_id must be a valid positive integer.');
    }
  } else if (!isUpdate) {
    errors.push('array_id is required.');
  }

  if (data.reading_date !== undefined) {
    if (!isValidDate(data.reading_date)) {
      errors.push('reading_date must be a valid date in YYYY-MM-DD format.');
    }
  } else if (!isUpdate) {
    errors.push('reading_date is required.');
  }

  if (data.energy_produced_mwh !== undefined) {
    const energy = Number(data.energy_produced_mwh);
    if (isNaN(energy) || energy < 0) {
      errors.push('energy_produced_mwh must be a number greater than or equal to 0.');
    }
  } else if (!isUpdate) {
    errors.push('energy_produced_mwh is required.');
  }

  if (data.irradiance !== undefined) {
    const irr = Number(data.irradiance);
    if (isNaN(irr) || irr < 0) {
      errors.push('irradiance must be a number greater than or equal to 0.');
    }
  } else if (!isUpdate) {
    errors.push('irradiance is required.');
  }

  return { isValid: errors.length === 0, errors };
}

module.exports = {
  isValidDate,
  validateSubstation,
  validateSolarArray,
  validatePowerGridFeed,
  validateSolarPanel,
  validateInverter,
  validateMaintenanceRecord,
  validateEnergyReading
};
