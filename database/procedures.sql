-- Run in the selected FWMS schema after create_tables.sql.
DROP PROCEDURE IF EXISTS get_pending_donations;
DROP PROCEDURE IF EXISTS total_food_quantity;
DROP PROCEDURE IF EXISTS get_ngo_distribution_report;
DROP PROCEDURE IF EXISTS get_volunteer_report;

DELIMITER $$

CREATE PROCEDURE get_pending_donations()
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE d_id INT;
    DECLARE qty INT;

    DECLARE cur CURSOR FOR
        SELECT donation_id, quantity
        FROM Food_Donation
        WHERE status = 'Pending';

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    OPEN cur;

    read_loop: LOOP
        FETCH cur INTO d_id, qty;

        IF done THEN
            LEAVE read_loop;
        END IF;

        SELECT d_id AS Donation_ID, qty AS Quantity;
    END LOOP;

    CLOSE cur;
END$$

DELIMITER ;
DELIMITER $$

CREATE PROCEDURE total_food_quantity()
BEGIN
    SELECT SUM(quantity) AS Total_Food,
           COUNT(*) AS Donation_Count,
           AVG(quantity) AS Average_Quantity
    FROM Food_Donation;
END$$

DELIMITER ;

DELIMITER $$
CREATE PROCEDURE get_ngo_distribution_report()
BEGIN
    DECLARE finished BOOLEAN DEFAULT FALSE;
    DECLARE entity_id INT;
    DECLARE entity_name VARCHAR(50);
    DECLARE events, kg, served BIGINT;
    DECLARE report_rows CURSOR FOR
        SELECT a.ngo_id, a.ngo_name, COUNT(e.donation_id),
               COALESCE(SUM(f.quantity), 0), COALESCE(SUM(e.people_served), 0)
        FROM NGO a
        LEFT JOIN Distribution e ON e.ngo_id = a.ngo_id
        LEFT JOIN Food_Donation f ON f.donation_id = e.donation_id
        GROUP BY a.ngo_id, a.ngo_name;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET finished = TRUE;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        DROP TEMPORARY TABLE IF EXISTS fwms_ngo_distribution_rows;
        RESIGNAL;
    END;

    CREATE TEMPORARY TABLE fwms_ngo_distribution_rows (
        ngo_id INT PRIMARY KEY, ngo_name VARCHAR(50),
        distribution_count BIGINT, food_received_kg BIGINT, people_served BIGINT
    );
    OPEN report_rows;
    read_loop: LOOP
        FETCH report_rows INTO entity_id, entity_name, events, kg, served;
        IF finished THEN LEAVE read_loop; END IF;
        INSERT INTO fwms_ngo_distribution_rows VALUES (entity_id, entity_name, events, kg, served);
    END LOOP;
    CLOSE report_rows;
    SELECT * FROM fwms_ngo_distribution_rows ORDER BY ngo_id;
    DROP TEMPORARY TABLE fwms_ngo_distribution_rows;
END$$
DELIMITER ;

DELIMITER $$
CREATE PROCEDURE get_volunteer_report()
BEGIN
    DECLARE finished BOOLEAN DEFAULT FALSE;
    DECLARE entity_id INT;
    DECLARE entity_name VARCHAR(50);
    DECLARE events, kg BIGINT;
    DECLARE report_rows CURSOR FOR
        SELECT a.volunteer_id, a.name, COUNT(e.donation_id),
               COALESCE(SUM(f.quantity), 0)
        FROM Volunteer a
        LEFT JOIN Pickup e ON e.volunteer_id = a.volunteer_id
        LEFT JOIN Food_Donation f ON f.donation_id = e.donation_id
        GROUP BY a.volunteer_id, a.name;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET finished = TRUE;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        DROP TEMPORARY TABLE IF EXISTS fwms_volunteer_rows;
        RESIGNAL;
    END;

    CREATE TEMPORARY TABLE fwms_volunteer_rows (
        volunteer_id INT PRIMARY KEY, volunteer_name VARCHAR(50),
        pickup_count BIGINT, food_handled_kg BIGINT
    );
    OPEN report_rows;
    read_loop: LOOP
        FETCH report_rows INTO entity_id, entity_name, events, kg;
        IF finished THEN LEAVE read_loop; END IF;
        INSERT INTO fwms_volunteer_rows VALUES (entity_id, entity_name, events, kg);
    END LOOP;
    CLOSE report_rows;
    SELECT * FROM fwms_volunteer_rows ORDER BY volunteer_id;
    DROP TEMPORARY TABLE fwms_volunteer_rows;
END$$
DELIMITER ;
