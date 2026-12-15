-- Synthetic demo data. Run in a dedicated session after the triggers.
-- Use generated keys so existing IDs do not need to start at 1.
DROP PROCEDURE IF EXISTS fwms_load_demo_50;
DELIMITER $$
CREATE PROCEDURE fwms_load_demo_50()
seed: BEGIN
    DECLARE i INT DEFAULT 1;
    DECLARE donor_key, ngo_key, volunteer_key, donation_key, amount INT;
    DECLARE tag CHAR(3);
    DECLARE city VARCHAR(50);
    DECLARE donated_on DATE;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    IF (SELECT COUNT(*) FROM information_schema.triggers
        WHERE trigger_schema = DATABASE() AND trigger_name IN
        ('trg_after_pickup','trg_after_distribution','trg_check_expiry',
         'trg_validate_quantity','trg_prevent_status_downgrade')) <> 5 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Install all five FWMS triggers first';
    END IF;

    START TRANSACTION;
    IF EXISTS (SELECT 1 FROM Donor WHERE contact_no LIKE 'FWMS-D-%')
       OR EXISTS (SELECT 1 FROM NGO WHERE contact_no LIKE 'FWMS-N-%')
       OR EXISTS (SELECT 1 FROM Volunteer WHERE contact_no LIKE 'FWMS-V-%') THEN
        ROLLBACK;
        SELECT 'Demo markers present. No rows inserted.' AS seed_result;
        LEAVE seed;
    END IF;

    WHILE i <= 50 DO
        SET tag = LPAD(i, 3, '0');
        SET city = ELT(1 + MOD(i-1, 8), 'Delhi', 'Mumbai', 'Pune', 'Bengaluru',
                       'Hyderabad', 'Kolkata', 'Jaipur', 'Chennai');
        SET amount = 5 + MOD(17*i, 46);
        SET donated_on = CASE
            WHEN i <= 16 THEN DATE_SUB(CURDATE(), INTERVAL 2 MONTH)
            WHEN i <= 32 THEN DATE_SUB(CURDATE(), INTERVAL 1 MONTH)
            ELSE CURDATE() END;

        INSERT INTO Donor (name, contact_no, address)
        VALUES (CONCAT(city, ' ', ELT(1+MOD(i,3),'Kitchen','Catering','Bakery'), ' ', tag),
                CONCAT('FWMS-D-',tag), CONCAT('Demo sector ',i,', ',city));
        SET donor_key = LAST_INSERT_ID();
        INSERT INTO NGO (ngo_name, location, contact_no)
        VALUES (CONCAT(city, ' Food Trust ',tag), city, CONCAT('FWMS-N-',tag));
        SET ngo_key = LAST_INSERT_ID();
        INSERT INTO Volunteer (name, contact_no)
        VALUES (CONCAT('Demo Volunteer ',tag), CONCAT('FWMS-V-',tag));
        SET volunteer_key = LAST_INSERT_ID();

        INSERT INTO Food_Donation (donor_id, ngo_id, food_type, quantity, expiry_time, donation_date)
        VALUES (donor_key, ngo_key,
                ELT(1+MOD(i-1,9),'Rice & Dal','Chapati & Sabzi','Biryani','Khichdi',
                    'Poha','Bread','Fruits','Sweets','Other'),
                amount, DATE_ADD(NOW(), INTERVAL (12+MOD(i,5)*6) HOUR), donated_on);
        SET donation_key = LAST_INSERT_ID();

        IF i <= 50 THEN
            INSERT INTO Pickup (donation_id, volunteer_id, pickup_time, pickup_status)
            VALUES (donation_key, volunteer_key, IF(donated_on=CURDATE(), NOW(),
                    TIMESTAMP(donated_on, '12:00:00')), 'Picked');
        END IF;
        IF i <= 50 THEN
            INSERT INTO Distribution (donation_id, ngo_id, people_served, distribution_date)
            VALUES (donation_key, ngo_key, amount*2, donated_on);
        END IF;
        SET i = i+1;
    END WHILE;
    COMMIT;
END$$
DELIMITER ;
CALL fwms_load_demo_50();
DROP PROCEDURE fwms_load_demo_50;
