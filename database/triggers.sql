-- Run in the selected FWMS schema after create_tables.sql.
DROP TRIGGER IF EXISTS trg_check_expiry;
DROP TRIGGER IF EXISTS trg_after_pickup;
DROP TRIGGER IF EXISTS trg_after_distribution;
DROP TRIGGER IF EXISTS trg_validate_quantity;
DROP TRIGGER IF EXISTS trg_prevent_status_downgrade;

DELIMITER $$

CREATE TRIGGER trg_check_expiry
BEFORE INSERT ON Food_Donation
FOR EACH ROW
BEGIN
    IF NEW.expiry_time < NOW() THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Cannot donate expired food';
    END IF;
END$$

DELIMITER ;
DELIMITER $$

CREATE TRIGGER trg_after_pickup
AFTER INSERT ON Pickup
FOR EACH ROW
BEGIN
    UPDATE Food_Donation
    SET status = 'Picked'
    WHERE donation_id = NEW.donation_id;
END$$

DELIMITER ;
DELIMITER $$

CREATE TRIGGER trg_after_distribution
AFTER INSERT ON Distribution
FOR EACH ROW
BEGIN
    UPDATE Food_Donation
    SET status = 'Distributed'
    WHERE donation_id = NEW.donation_id;
END$$

DELIMITER ;

DELIMITER $$
CREATE TRIGGER trg_validate_quantity
BEFORE INSERT ON Food_Donation
FOR EACH ROW
BEGIN
    IF NEW.quantity IS NULL OR NEW.quantity <= 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Quantity must be positive';
    END IF;
END$$

CREATE TRIGGER trg_prevent_status_downgrade
BEFORE UPDATE ON Food_Donation
FOR EACH ROW
BEGIN
    IF OLD.status = 'Distributed' AND NOT (NEW.status <=> 'Distributed') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Cannot revert a distributed donation';
    END IF;
END$$
DELIMITER ;
