  Option 2: PowerShell / Terminal se                                                                                           
                                                                                                                               
  Kyunki mysql global PATH mein nahi hai, aap MySQL Server folder se directly run kar sakte ho:                                
                                                                                                                               
  1. PowerShell open karo aur MySQL CLI start karo:                                                                            
    & "C:\Program Files\MySQL\MySQL Server 26.10\bin\mysql.exe" -u root -p                                                     
                                                                                                                               
  2. Apna MySQL password type karo aur Enter dabao.                                                                            
  3. Database select karo:                                                                                                     
    USE FoodWasteManagement;                                                                                                   
                                                                                                                               
  4. Saari tables ki list dekhne ke liye:                                                                                      
    SHOW TABLES;                                                                                                               
                                                                                                                               
  5. Kisi bhi table ka data dekhne ke liye SELECT * FROM <table_name>; run karo:                                               
    SELECT * FROM Donor;                                                                                                        
    SELECT * FROM NGO;                                                                                                         
    SELECT * FROM Volunteer;                                                                                                   
    SELECT * FROM Food_Donation;                                                                                               
    SELECT * FROM Pickup;                                                                                                      
    SELECT * FROM Distribution;                                                                                                
    SELECT * FROM Contact_Message;                                                                                             
    SELECT id, display_name, email, created_at FROM FWMS_Admin;                                                                
                                                                                                                               
  6. Bahar nikalne ke liye likho:                                                                                              
    EXIT;                                                                                                                      
                                                                                                                               
  ──────                                                                                                                       
  Project ki Tables (Reference)                                                                                                
                                                                                                                               
  • database/create_tables.sql: Donor, NGO, Volunteer, Food_Donation, Pickup, Distribution                                     
  • database/migrations/001_public_features.sql: Contact_Message                                                               
  • database/admin.sql: FWMS_Admin                                                                                             
                                                                                                                               
  │ Tip: Agar table mein columns zyada hon aur PowerShell mein output tedha dikhe, toh ; ki jagah \G lagao (e.g., SELECT * FROM
  │ Food_Donation\G) — har row clean vertical format mein dikhegi.                                                             
