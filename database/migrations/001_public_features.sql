-- Backward-compatible migration for Public Website & Admin Panel enhancements.
-- Run after create_tables.sql, triggers.sql, and procedures.sql in the FoodWasteManagement schema.
-- Safe to run multiple times (idempotent): preserves all existing tables, triggers, constraints, and data.

DROP PROCEDURE IF EXISTS fwms_apply_migration_001;

DELIMITER $$

CREATE PROCEDURE fwms_apply_migration_001()
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Food_Donation' AND COLUMN_NAME = 'pickup_address'
    ) THEN
        ALTER TABLE Food_Donation ADD COLUMN pickup_address VARCHAR(150) NULL AFTER expiry_time;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Food_Donation' AND COLUMN_NAME = 'notes'
    ) THEN
        ALTER TABLE Food_Donation ADD COLUMN notes VARCHAR(500) NULL AFTER pickup_address;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Volunteer' AND COLUMN_NAME = 'availability'
    ) THEN
        ALTER TABLE Volunteer ADD COLUMN availability VARCHAR(100) NULL AFTER contact_no;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Volunteer' AND COLUMN_NAME = 'notes'
    ) THEN
        ALTER TABLE Volunteer ADD COLUMN notes VARCHAR(300) NULL AFTER availability;
    END IF;
END$$

DELIMITER ;

CALL fwms_apply_migration_001();
DROP PROCEDURE IF EXISTS fwms_apply_migration_001;

CREATE TABLE IF NOT EXISTS Contact_Message (
    message_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(60) NOT NULL,
    email VARCHAR(190) NOT NULL,
    subject VARCHAR(120) NOT NULL,
    message VARCHAR(1000) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'New',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
