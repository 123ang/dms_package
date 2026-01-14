-- Fix admin password hash
UPDATE users 
SET password_hash = '$2b$12$tBBcU5.jdfKsr0cXCV.KOueeSdm0cFWJMo3t4D/qLK90RMfzNKA76' 
WHERE email = 'admin@university.edu.my';
