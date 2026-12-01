-- =====================================================================
-- Renewable Solar Farm Management System
-- Database Schema Definition (01_schema.sql)
--
-- Table relationships follow the project data model.
-- Target DBMS: MySQL 8.x (InnoDB)
-- Domain Tables: Exactly 7 tables (No user/admin/session table)
-- =====================================================================

CREATE DATABASE IF NOT EXISTS solar_farm;
USE solar_farm;

-- ---------------------------------------------------------------------
-- 1. SUBSTATION
-- Primary Key: substation_name
-- Description: Stores grid distribution substations receiving electricity.
-- ---------------------------------------------------------------------
CREATE TABLE SUBSTATION (
    substation_name VARCHAR(50) PRIMARY KEY,
    location VARCHAR(100) NOT NULL UNIQUE,
    voltage_kv INT NOT NULL,
    operational_status VARCHAR(20) NOT NULL DEFAULT 'Operational',
    CONSTRAINT chk_substation_voltage
        CHECK (voltage_kv IN (115, 230, 400)),
    CONSTRAINT chk_substation_status
        CHECK (operational_status IN ('Operational', 'Maintenance', 'Standby'))
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 2. SOLAR_ARRAY
-- Primary Key: array_id
-- Description: Stores solar field arrays grouping panels and inverters.
-- ---------------------------------------------------------------------
CREATE TABLE SOLAR_ARRAY (
    array_id INT PRIMARY KEY,
    array_location VARCHAR(100) NOT NULL UNIQUE,
    inverter_brand VARCHAR(50) NOT NULL,
    panel_count INT NOT NULL,
    CONSTRAINT chk_array_panel_count
        CHECK (panel_count > 0)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 3. POWER_GRID_FEED
-- Primary Key: feed_id
-- Foreign Keys: substation_name -> SUBSTATION, array_id -> SOLAR_ARRAY
-- ER Relationship: SOLAR_ARRAY 1:1 POWER_GRID_FEED (enforced by UNIQUE on array_id)
-- Description: Feeds routing generated power from arrays to substations.
-- ---------------------------------------------------------------------
CREATE TABLE POWER_GRID_FEED (
    feed_id VARCHAR(20) PRIMARY KEY,
    substation_name VARCHAR(50) NOT NULL,
    line_voltage_kv INT NOT NULL,
    megawatt_output_hr DECIMAL(6,2) NOT NULL,
    array_id INT NOT NULL,
    CONSTRAINT uq_feed_array
        UNIQUE (array_id),
    CONSTRAINT chk_feed_voltage
        CHECK (line_voltage_kv IN (115, 230, 400)),
    CONSTRAINT chk_feed_output
        CHECK (megawatt_output_hr >= 0),
    CONSTRAINT fk_feed_substation
        FOREIGN KEY (substation_name)
        REFERENCES SUBSTATION(substation_name),
    CONSTRAINT fk_feed_array
        FOREIGN KEY (array_id)
        REFERENCES SOLAR_ARRAY(array_id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 4. SOLAR_PANEL
-- Primary Key: panel_id
-- Foreign Key: array_id -> SOLAR_ARRAY
-- Description: Individual solar photovoltaic panels in an array.
-- ---------------------------------------------------------------------
CREATE TABLE SOLAR_PANEL (
    panel_id VARCHAR(20) PRIMARY KEY,
    array_id INT NOT NULL,
    panel_model VARCHAR(50) NOT NULL,
    rated_watt INT NOT NULL,
    installation_date DATE NOT NULL,
    panel_status VARCHAR(20) NOT NULL DEFAULT 'Active',
    CONSTRAINT chk_panel_watt
        CHECK (rated_watt > 0),
    CONSTRAINT chk_panel_status
        CHECK (panel_status IN ('Active', 'Maintenance', 'Inactive')),
    CONSTRAINT fk_panel_array
        FOREIGN KEY (array_id)
        REFERENCES SOLAR_ARRAY(array_id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 5. INVERTER
-- Primary Key: inverter_id
-- Foreign Key: array_id -> SOLAR_ARRAY
-- Description: Inverters converting solar DC power to AC for transmission.
-- ---------------------------------------------------------------------
CREATE TABLE INVERTER (
    inverter_id VARCHAR(20) PRIMARY KEY,
    array_id INT NOT NULL,
    inverter_brand VARCHAR(50) NOT NULL,
    rated_capacity_kw DECIMAL(8,2) NOT NULL,
    operational_status VARCHAR(20) NOT NULL DEFAULT 'Operational',
    CONSTRAINT chk_inverter_capacity
        CHECK (rated_capacity_kw > 0),
    CONSTRAINT chk_inverter_status
        CHECK (operational_status IN ('Operational', 'Maintenance', 'Standby')),
    CONSTRAINT fk_inverter_array
        FOREIGN KEY (array_id)
        REFERENCES SOLAR_ARRAY(array_id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 6. MAINTENANCE_RECORD
-- Primary Key: maintenance_id
-- Foreign Key: feed_id -> POWER_GRID_FEED
-- Relationship: POWER_GRID_FEED 1:N MAINTENANCE_RECORD.
-- Description: Logs of maintenance tasks performed on power grid feeds.
-- ---------------------------------------------------------------------
CREATE TABLE MAINTENANCE_RECORD (
    maintenance_id VARCHAR(20) PRIMARY KEY,
    feed_id VARCHAR(20) NOT NULL,
    maintenance_date DATE NOT NULL,
    maintenance_type VARCHAR(50) NOT NULL,
    cost DECIMAL(10,2) NOT NULL,
    technician_name VARCHAR(80) NOT NULL,
    CONSTRAINT chk_maintenance_cost
        CHECK (cost >= 0),
    CONSTRAINT fk_maintenance_feed
        FOREIGN KEY (feed_id)
        REFERENCES POWER_GRID_FEED(feed_id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 7. ENERGY_READING
-- Primary Key: reading_id
-- Foreign Key: array_id -> SOLAR_ARRAY
-- Description: Daily energy output and solar irradiance readings.
-- ---------------------------------------------------------------------
CREATE TABLE ENERGY_READING (
    reading_id VARCHAR(20) PRIMARY KEY,
    array_id INT NOT NULL,
    reading_date DATE NOT NULL,
    energy_produced_mwh DECIMAL(10,2) NOT NULL,
    irradiance DECIMAL(8,2) NOT NULL,
    CONSTRAINT chk_energy
        CHECK (energy_produced_mwh >= 0),
    CONSTRAINT chk_irradiance
        CHECK (irradiance >= 0),
    CONSTRAINT fk_energy_array
        FOREIGN KEY (array_id)
        REFERENCES SOLAR_ARRAY(array_id)
) ENGINE=InnoDB;
