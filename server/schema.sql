-- ====================================================================
-- Sarvjan Saathi (सर्वजन साथी)
-- Sovereign Citizen Services & Interoperability Platform
-- Motto: “सर्वजन हिताय सर्वजन सुखाय”
-- MySQL Database Schema & Initial Seed
-- ====================================================================

CREATE DATABASE IF NOT EXISTS sarvjan_saathi
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE sarvjan_saathi;

-- 1. Users Table (Authentication & Demographic Access)
CREATE TABLE IF NOT EXISTS users (
  user_id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  role ENUM('CITIZEN', 'OFFICER', 'ADMIN') NOT NULL DEFAULT 'CITIZEN',
  citizen_id VARCHAR(64),
  department_id VARCHAR(64),
  designation VARCHAR(255),
  demographic_category ENUM('STUDENT', 'TEENAGER', 'WOMAN', 'SENIOR', 'JOB_SEEKER', 'GENERAL') DEFAULT 'GENERAL',
  gender ENUM('MALE', 'FEMALE', 'OTHER') DEFAULT 'OTHER',
  mobile VARCHAR(32),
  password VARCHAR(255) NOT NULL,
  allow_notifications BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_citizen_id (citizen_id),
  INDEX idx_category (demographic_category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Citizens Profile Table
CREATE TABLE IF NOT EXISTS citizens (
  citizen_id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(32),
  date_of_birth DATE,
  gender ENUM('MALE', 'FEMALE', 'OTHER') DEFAULT 'MALE',
  demographic_category ENUM('STUDENT', 'TEENAGER', 'WOMAN', 'SENIOR', 'JOB_SEEKER', 'GENERAL') DEFAULT 'GENERAL',
  address TEXT,
  district VARCHAR(100),
  state VARCHAR(100),
  pincode VARCHAR(16),
  verification_status ENUM('VERIFIED', 'PENDING', 'REJECTED') DEFAULT 'VERIFIED',
  profile_completeness INT DEFAULT 95,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_district_state (district, state)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Government IDs & Credentials (GovLocker)
CREATE TABLE IF NOT EXISTS government_ids (
  id VARCHAR(64) PRIMARY KEY,
  citizen_id VARCHAR(64) NOT NULL,
  id_type VARCHAR(64) NOT NULL,
  title VARCHAR(255) NOT NULL,
  category ENUM('IDENTITY', 'TAX', 'DRIVING', 'ELECTORAL', 'TRAVEL', 'WELFARE', 'CERTIFICATE', 'EDUCATION', 'VEHICLE') NOT NULL,
  id_number VARCHAR(128) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  date_of_birth DATE,
  gender ENUM('MALE', 'FEMALE', 'OTHER'),
  father_or_spouse_name VARCHAR(255),
  issuing_authority VARCHAR(255) NOT NULL,
  issue_date DATE NOT NULL,
  expiry_date DATE,
  verification_status ENUM('VERIFIED', 'PENDING', 'UNVERIFIED') DEFAULT 'VERIFIED',
  verification_hash VARCHAR(128) NOT NULL,
  qr_data TEXT,
  attributes JSON,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_citizen (citizen_id),
  INDEX idx_id_number (id_number),
  INDEX idx_hash (verification_hash)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Verified Cryptographic Documents (Issued by Sarvjan Saathi)
CREATE TABLE IF NOT EXISTS verified_documents (
  document_id VARCHAR(64) PRIMARY KEY,
  id_type VARCHAR(64) NOT NULL,
  title VARCHAR(255) NOT NULL,
  hindi_title VARCHAR(255),
  category VARCHAR(64) NOT NULL,
  issuing_authority VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  father_or_spouse_name VARCHAR(255),
  date_of_birth DATE,
  gender ENUM('MALE', 'FEMALE', 'OTHER') DEFAULT 'OTHER',
  issue_date DATE NOT NULL,
  expiry_date DATE,
  verification_status ENUM('VERIFIED', 'REVOKED', 'SUSPENDED') DEFAULT 'VERIFIED',
  verification_hash VARCHAR(128) NOT NULL,
  qr_data TEXT NOT NULL,
  attributes JSON,
  digital_signature JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_doc_hash (verification_hash),
  INDEX idx_full_name (full_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. DigiLocker Drive (Personal Uploaded Documents)
CREATE TABLE IF NOT EXISTS uploaded_documents (
  id VARCHAR(64) PRIMARY KEY,
  citizen_id VARCHAR(64) NOT NULL,
  title VARCHAR(255) NOT NULL,
  hindi_title VARCHAR(255),
  category ENUM('EDUCATION', 'IDENTITY', 'CERTIFICATE', 'FINANCE', 'VEHICLE', 'MEDICAL', 'OTHER') NOT NULL,
  document_type VARCHAR(128) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_size BIGINT NOT NULL,
  file_type VARCHAR(128) NOT NULL,
  file_data_url LONGTEXT,
  issuing_authority VARCHAR(255) NOT NULL,
  issue_date DATE,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  sha256_hash VARCHAR(128) NOT NULL,
  is_self_attested BOOLEAN DEFAULT TRUE,
  self_attestation_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  verification_status ENUM('VERIFIED', 'SELF_ATTESTED', 'PENDING') DEFAULT 'VERIFIED',
  qr_data TEXT,
  notes TEXT,
  INDEX idx_user_docs (citizen_id),
  INDEX idx_sha256 (sha256_hash)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Applications Table
CREATE TABLE IF NOT EXISTS applications (
  application_id VARCHAR(64) PRIMARY KEY,
  citizen_id VARCHAR(64) NOT NULL,
  service_id VARCHAR(64) NOT NULL,
  service_name VARCHAR(255) NOT NULL,
  department_id VARCHAR(64) NOT NULL,
  status ENUM('DRAFT', 'SUBMITTED', 'IN_VERIFICATION', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'INFO_REQUESTED') NOT NULL DEFAULT 'SUBMITTED',
  current_stage VARCHAR(128) NOT NULL DEFAULT 'Document Verification',
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data JSON,
  INDEX idx_app_citizen (citizen_id),
  INDEX idx_app_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. Notifications & Alerts Table (Scholarships, Circulars, Jobs)
CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  type VARCHAR(64) NOT NULL,
  category ENUM('SCHOLARSHIP', 'NOTICE', 'EXAM_JOB', 'APPLICATION', 'DOCUMENT') NOT NULL,
  priority VARCHAR(32) NOT NULL DEFAULT 'MEDIUM',
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  link VARCHAR(255),
  action_label VARCHAR(128),
  read_status BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_notif (user_id),
  INDEX idx_category_notif (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 8. Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
  id VARCHAR(64) PRIMARY KEY,
  request_id VARCHAR(64) NOT NULL,
  actor VARCHAR(64) NOT NULL,
  department_id VARCHAR(64) NOT NULL,
  action VARCHAR(255) NOT NULL,
  data_type VARCHAR(128),
  status ENUM('SUCCESS', 'FAILED', 'PENDING') NOT NULL DEFAULT 'SUCCESS',
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_actor (actor),
  INDEX idx_dept (department_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 9. Dedicated Sovereign Verification Registry with Unique Type Keys
CREATE TABLE IF NOT EXISTS document_verification_registry (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  verification_key VARCHAR(64) NOT NULL UNIQUE,          -- Unique Key: e.g. VKEY-DOM-2026-89421
  document_id VARCHAR(64) NOT NULL UNIQUE,               -- Unique Key: e.g. DOC-DOM-2026-89421
  sha256_hash VARCHAR(128) NOT NULL UNIQUE,              -- Unique Key: e.g. SHA256:e3b0c44298fc1c...
  qr_code_hash VARCHAR(128) NOT NULL UNIQUE,             -- Unique Key: e.g. QR:7f83b165...
  digital_signature_serial VARCHAR(128) NOT NULL UNIQUE,    -- Unique Key: e.g. IN-GOV-2024-0091823
  key_type ENUM('CRYPTOGRAPHIC_HASH', 'QR_CODE_KEY', 'DOCUMENT_NUMBER', 'DIGITAL_SIGNATURE', 'BARCODE_KEY') DEFAULT 'CRYPTOGRAPHIC_HASH',
  document_type VARCHAR(64) NOT NULL,
  citizen_id VARCHAR(64) NOT NULL,
  holder_name VARCHAR(255) NOT NULL,
  issuing_authority VARCHAR(255) NOT NULL,
  issue_date DATE NOT NULL,
  expiry_date DATE NULL,
  verification_status ENUM('VALID', 'REVOKED', 'EXPIRED', 'SUSPENDED', 'FLAGGED') DEFAULT 'VALID',
  scan_count INT DEFAULT 0,
  last_scanned_at TIMESTAMP NULL,
  payload_attributes JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_vkey (verification_key),
  INDEX idx_doc_id (document_id),
  INDEX idx_hash (sha256_hash),
  INDEX idx_qr (qr_code_hash),
  INDEX idx_sig (digital_signature_serial),
  INDEX idx_holder (holder_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 10. Verification Audit Trail (logs every entry check)
CREATE TABLE IF NOT EXISTS verification_audit_log (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  verification_key VARCHAR(64),
  matched_by_key_type VARCHAR(64) NOT NULL,
  search_query VARCHAR(255) NOT NULL,
  verifier_ip VARCHAR(64) DEFAULT '127.0.0.1',
  result_status ENUM('SUCCESS_AUTHENTIC', 'FAILED_NOT_FOUND', 'REVOKED', 'SUSPICIOUS') NOT NULL,
  verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_audit_key (verification_key),
  INDEX idx_audit_time (verified_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ====================================================================
-- Initial Seed Data
-- ====================================================================

-- Seed Users (Passwords stored securely with Salted SHA-256)
INSERT INTO users (user_id, name, email, role, citizen_id, department_id, designation, demographic_category, gender, password)
VALUES
  ('USR-001', 'Naman Jangir', 'citizen@gov.in', 'CITIZEN', 'CIT-10492', NULL, NULL, 'STUDENT', 'MALE', 'sha256:govsalt2026:26609ac3d8419d82bf0ff0bc54fbcd4e586742b5669c1542514d5edbee6e6501'),
  ('USR-002', 'Meera Iyer', 'officer@gov.in', 'OFFICER', NULL, 'DEP-EDU', 'Scholarship Verification Officer', 'GENERAL', 'FEMALE', 'sha256:govsalt2026:0cb753b0d5187d0b3373ff8b127cc9c0bd8426ab862a0bede1e5f26d6a3a7b3e'),
  ('USR-002B', 'Meera Iyer', 'officer.education@gov.in', 'OFFICER', NULL, 'DEP-EDU', 'Higher Education Scrutiny Officer', 'GENERAL', 'FEMALE', 'sha256:govsalt2026:0cb753b0d5187d0b3373ff8b127cc9c0bd8426ab862a0bede1e5f26d6a3a7b3e'),
  ('USR-002C', 'Rajesh Varma', 'officer.revenue@gov.in', 'OFFICER', NULL, 'DEP-REV', 'Tehsildar & Revenue Land Officer', 'GENERAL', 'MALE', 'sha256:govsalt2026:0cb753b0d5187d0b3373ff8b127cc9c0bd8426ab862a0bede1e5f26d6a3a7b3e'),
  ('USR-002D', 'Dr. Sunita Rao', 'officer.health@gov.in', 'OFFICER', NULL, 'DEP-HLT', 'Chief Medical Verification Officer', 'GENERAL', 'FEMALE', 'sha256:govsalt2026:0cb753b0d5187d0b3373ff8b127cc9c0bd8426ab862a0bede1e5f26d6a3a7b3e'),
  ('USR-002E', 'Vikram Singh', 'officer.transport@gov.in', 'OFFICER', NULL, 'DEP-TRN', 'Regional Transport Officer (RTO)', 'GENERAL', 'MALE', 'sha256:govsalt2026:0cb753b0d5187d0b3373ff8b127cc9c0bd8426ab862a0bede1e5f26d6a3a7b3e'),
  ('USR-003', 'Rohit Deshmukh', 'admin@gov.in', 'ADMIN', NULL, 'PLATFORM', 'National Interoperability Director', 'GENERAL', 'MALE', 'sha256:govsalt2026:f010be82b32d91a05420e6c80f9590ac6acf4f12ce8c8cbad46ecc6238c52542')
ON DUPLICATE KEY UPDATE name=VALUES(name), email=VALUES(email), password=VALUES(password), department_id=VALUES(department_id), designation=VALUES(designation);

-- Seed Citizen Profile
INSERT INTO citizens (citizen_id, name, email, phone, date_of_birth, gender, demographic_category, address, district, state, pincode, verification_status, profile_completeness)
VALUES
  ('CIT-10492', 'Naman Jangir', 'naman.jangir@gov.in', '+91 98765 43210', '2003-04-18', 'MALE', 'STUDENT', '14, Shivaji Nagar, Ward 7', 'Pune', 'Maharashtra', '411005', 'VERIFIED', 95)
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- Seed Government IDs
INSERT INTO government_ids (id, citizen_id, id_type, title, category, id_number, full_name, date_of_birth, gender, father_or_spouse_name, issuing_authority, issue_date, verification_status, verification_hash, qr_data, attributes)
VALUES
  ('GID-AADHAAR-01', 'CIT-10492', 'AADHAAR', 'Aadhaar Card', 'IDENTITY', '5421-8902-7319', 'Naman Jangir', '2003-04-18', 'MALE', 'Ramesh Jangir', 'Unique Identification Authority of India (UIDAI)', '2018-09-12', 'VERIFIED', 'SHA256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069', 'https://uidai.gov.in/verify?uid=542189027319', '{"address": "14, Shivaji Nagar, Ward 7", "district": "Pune", "state": "Maharashtra", "pincode": "411005"}'),
  ('GID-PAN-01', 'CIT-10492', 'PAN', 'Permanent Account Number (PAN)', 'TAX', 'ABCPS4821E', 'Naman Jangir', '2003-04-18', 'MALE', 'Ramesh Jangir', 'Income Tax Department, Govt of India', '2021-06-20', 'VERIFIED', 'SHA256:4d6f839a8c129e55b0a394132145b4129e54a9382173fba88029c7b508f77341', 'https://incometaxindia.gov.in/pan/ABCPS4821E', '{"pan": "ABCPS4821E", "status": "Active & Aadhaar Linked"}')
ON DUPLICATE KEY UPDATE title=VALUES(title);

-- Seed Verified Documents
INSERT INTO verified_documents (document_id, id_type, title, hindi_title, category, issuing_authority, full_name, father_or_spouse_name, date_of_birth, gender, issue_date, verification_status, verification_hash, qr_data, attributes, digital_signature)
VALUES
  ('DOC-DOM-2026-89421', 'DOMICILE_CERT', 'Domicile & Residence Certificate', 'निवास एवं अधिवास प्रमाण पत्र', 'CERTIFICATE', 'Sub-Divisional Magistrate, Pune, Govt of Maharashtra', 'Naman Jangir', 'Ramesh Jangir', '2003-04-18', 'MALE', '2024-03-14', 'VERIFIED', 'SHA256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', 'https://sarvjansaathi.gov.in/verify?id=DOC-DOM-2026-89421', '{"residencePeriod": "Since Birth (21 Years)", "district": "Pune", "state": "Maharashtra"}', '{"signedBy": "SDM Pune Division (e-Sign 3.0)", "timestamp": "2024-03-14T11:42:00Z", "algorithm": "SHA256withRSA", "certSerial": "IN-GOV-2024-0091823"}'),
  ('DOC-INC-2026-31940', 'INCOME_CERT', 'Annual Family Income Certificate', 'वार्षिक पारिवारिक आय प्रमाण पत्र', 'CERTIFICATE', 'Revenue & Land Reforms Department, Maharashtra', 'Naman Jangir', 'Ramesh Jangir', '2003-04-18', 'MALE', '2025-05-10', 'VERIFIED', 'SHA256:5b81093f88210494883baef839211029487c8831b54a883912049ff82710342', 'https://sarvjansaathi.gov.in/verify?id=DOC-INC-2026-31940', '{"annualIncome": "₹2,40,000", "issuingOfficer": "Tehsildar, Haveli Pune"}', '{"signedBy": "Tehsildar Haveli (Digital Signature)", "timestamp": "2025-05-10T09:15:22Z", "algorithm": "SHA256withRSA", "certSerial": "IN-GOV-2025-0817291"}')
ON DUPLICATE KEY UPDATE title=VALUES(title);

-- Seed Applications
INSERT INTO applications (application_id, citizen_id, service_id, service_name, department_id, status, current_stage, submitted_at, data)
VALUES
  ('APP-20481', 'CIT-10492', 'SVC-SCHOLARSHIP', 'National Merit Scholarship 2026', 'DEP-EDU', 'UNDER_REVIEW', 'Officer Scrutiny & DBT Sanction', '2026-09-18 10:20:00', '{"annualIncome": "₹2,40,000", "board": "CBSE", "percentage": "92.4%"}'),
  ('APP-19820', 'CIT-10492', 'SVC-INCOME', 'Annual Family Income Certificate', 'DEP-REV', 'APPROVED', 'Certificate Issued with Digital Signature', '2026-09-10 14:15:00', '{"annualIncome": "₹2,40,000", "tehsil": "Haveli Pune"}'),
  ('APP-21004', 'CIT-10492', 'SVC-RESIDENCE', 'Domicile & Residence Certificate', 'DEP-REV', 'APPROVED', 'Dispatched to GovLocker', '2026-09-02 09:30:00', '{"district": "Pune", "state": "Maharashtra"}'),
  ('APP-22310', 'CIT-10492', 'SVC-TRANSPORT', 'Learner & Driving Licence Renewal', 'DEP-TRN', 'SUBMITTED', 'Biometric & Document Verification', '2026-09-22 16:45:00', '{"rtoCode": "MH-12", "vehicleClass": "LMV"}')
ON DUPLICATE KEY UPDATE status=VALUES(status);

-- Seed Uploaded Documents (DigiLocker Drive)
INSERT INTO uploaded_documents (id, citizen_id, title, hindi_title, category, document_type, file_name, file_size, file_type, issuing_authority, issue_date, uploaded_at, sha256_hash, is_self_attested, verification_status, qr_data, notes)
VALUES
  ('DIGI-DOC-10492-01', 'CIT-10492', 'Class 10 CBSE Board Marksheet & Certificate', 'कक्षा 10 सीबीएसई बोर्ड अंकतालिका', 'EDUCATION', 'Class 10 Marksheet', 'CBSE_10th_Marksheet_Naman_Jangir.pdf', 1428500, 'application/pdf', 'Central Board of Secondary Education (CBSE)', '2019-05-28', '2024-01-15 10:30:00', 'SHA256:3a7c8e9b012f4d6e8a1b2c3d4e5f60718293a4b5c6d7e8f9a0b1c2d3e4f5a6b7', TRUE, 'VERIFIED', 'https://sarvjansaathi.gov.in/verify?id=DIGI-DOC-10492-01', 'Verified against CBSE DigiLocker academic database.'),
  ('DIGI-DOC-10492-02', 'CIT-10492', 'State Domicile Certificate (Maharashtra)', 'महाराष्ट्र अधिवास प्रमाण पत्र', 'CERTIFICATE', 'Domicile Certificate', 'Domicile_Certificate_Pune_Naman.pdf', 845200, 'application/pdf', 'Revenue & Forest Department, Govt of Maharashtra', '2023-08-14', '2024-02-10 14:15:00', 'SHA256:7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c', TRUE, 'VERIFIED', 'https://sarvjansaathi.gov.in/verify?id=DIGI-DOC-10492-02', 'Digitally signed with SDM Pune electronic seal.'),
  ('DIGI-DOC-10492-03', 'CIT-10492', 'Universal CoWIN COVID-19 Vaccination Certificate', 'सार्वभौमिक टीकाकरण प्रमाण पत्र', 'MEDICAL', 'Vaccination Certificate', 'CoWIN_Vaccination_Certificate_Final.pdf', 512300, 'application/pdf', 'Ministry of Health and Family Welfare, Govt of India', '2022-11-04', '2024-03-01 09:00:00', 'SHA256:9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d', TRUE, 'VERIFIED', 'https://sarvjansaathi.gov.in/verify?id=DIGI-DOC-10492-03', 'Both doses complete. WHO compliant QR code.')
ON DUPLICATE KEY UPDATE title=VALUES(title);

-- Seed Notifications across Government Departments
INSERT INTO notifications (id, user_id, type, category, priority, title, message, link, action_label)
VALUES
  ('NOTIF-SCH-01', 'USR-001', 'SCHOLARSHIP_ALERT', 'SCHOLARSHIP', 'URGENT', '🎓 National Merit Scholarship 2026-27 Open (₹25,000/yr)', 'Applications are open for Higher Secondary and College students with family income < ₹3,00,000. Higher Education Department verifies eligibility automatically.', '/citizen/forms?category=STUDENT', 'Apply via Auto-Fill'),
  ('NOTIF-DOC-02', 'USR-001', 'GOVERNMENT_NOTICE', 'NOTICE', 'HIGH', '📢 Mandatory DigiLocker e-KYC Verification Circular', 'Government of India has mandated linking DigiLocker ID with citizen profiles for direct DBT disbursement and sovereign verification.', '/citizen/locker', 'Verify Now'),
  ('NOTIF-JOB-03', 'USR-001', 'EXAM_JOB_ALERT', 'EXAM_JOB', 'MEDIUM', '💼 Staff Selection Commission (SSC) Combined Graduate Level 2026', 'Recruitment notification released for 14,000+ Group B & C gazetted and non-gazetted positions across Central Ministries.', '/citizen/forms', 'View Notification'),
  ('NOTIF-APP-04', 'USR-001', 'APPLICATION_APPROVED', 'APPLICATION', 'HIGH', '✅ Income Certificate APP-20481 Approved', 'Your application for Annual Family Income Certificate has been approved by the Revenue & Land Reforms Department.', '/citizen/applications', 'Download Certificate'),
  ('NOTIF-HLT-05', 'USR-001', 'DOCUMENT_ISSUED', 'DOCUMENT', 'MEDIUM', '🏥 Ayushman Bharat ABHA Health ID Created', 'National Health Authority has synced your digital health locker and verified immunization records.', '/citizen/documents', 'View ABHA Card'),
  ('NOTIF-TRN-06', 'USR-001', 'GOVERNMENT_NOTICE', 'NOTICE', 'MEDIUM', '🚗 Transport RTO: Parivahan Vehicle Fitness Advisory', 'State Transport Department announces contactless renewal of vehicle fitness and commercial permits.', '/citizen/services', 'Explore Services')
ON DUPLICATE KEY UPDATE title=VALUES(title), message=VALUES(message);

-- Seed Unique Key Verification Registry
INSERT INTO document_verification_registry (verification_key, document_id, sha256_hash, qr_code_hash, digital_signature_serial, key_type, document_type, citizen_id, holder_name, issuing_authority, issue_date, verification_status, scan_count, payload_attributes)
VALUES
  (
    'VKEY-DOM-2026-89421',
    'DOC-DOM-2026-89421',
    'SHA256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    'QR:sarvjansaathi.gov.in/verify?id=DOC-DOM-2026-89421',
    'IN-GOV-2024-0091823',
    'DOCUMENT_NUMBER',
    'DOMICILE_CERT',
    'CIT-10492',
    'Naman Jangir',
    'Sub-Divisional Magistrate, Pune, Govt of Maharashtra',
    '2024-03-14',
    'VALID',
    12,
    '{"residencePeriod": "21 Years", "district": "Pune", "state": "Maharashtra"}'
  ),
  (
    'VKEY-INC-2026-31940',
    'DOC-INC-2026-31940',
    'SHA256:5b81093f88210494883baef839211029487c8831b54a883912049ff82710342',
    'QR:sarvjansaathi.gov.in/verify?id=DOC-INC-2026-31940',
    'IN-GOV-2025-0817291',
    'DOCUMENT_NUMBER',
    'INCOME_CERT',
    'CIT-10492',
    'Naman Jangir',
    'Revenue & Land Reforms Department, Maharashtra',
    '2025-05-10',
    'VALID',
    8,
    '{"annualIncome": "₹2,40,000", "issuingOfficer": "Tehsildar, Haveli Pune"}'
  ),
  (
    'VKEY-CBSE-10492-01',
    'DIGI-DOC-10492-01',
    'SHA256:3a7c8e9b012f4d6e8a1b2c3d4e5f60718293a4b5c6d7e8f9a0b1c2d3e4f5a6b7',
    'QR:sarvjansaathi.gov.in/verify?id=DIGI-DOC-10492-01',
    'IN-CBSE-ACAD-2019-8921',
    'CRYPTOGRAPHIC_HASH',
    'MARKSHEET',
    'CIT-10492',
    'Naman Jangir',
    'Central Board of Secondary Education (CBSE)',
    '2019-05-28',
    'VALID',
    5,
    '{"board": "CBSE", "rollNo": "6182941", "year": "2019", "percentage": "92.4%"}'
  )
ON DUPLICATE KEY UPDATE holder_name=VALUES(holder_name);

-- 10. Citizen Department Messages & Grievances Table
CREATE TABLE IF NOT EXISTS citizen_messages (
  id VARCHAR(64) PRIMARY KEY,
  ticket_number VARCHAR(64) NOT NULL UNIQUE,
  sender_id VARCHAR(64) NOT NULL,
  sender_name VARCHAR(255) NOT NULL,
  sender_role ENUM('CITIZEN', 'OFFICER', 'ADMIN') NOT NULL DEFAULT 'CITIZEN',
  recipient_department_id VARCHAR(64) NOT NULL,
  recipient_department_name VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  category ENUM('GRIEVANCE', 'ENQUIRY', 'DOCUMENT_ISSUE', 'SCHEME_HELP', 'GENERAL') NOT NULL DEFAULT 'GRIEVANCE',
  priority ENUM('LOW', 'MEDIUM', 'HIGH', 'URGENT') NOT NULL DEFAULT 'MEDIUM',
  content TEXT NOT NULL,
  attachment_name VARCHAR(255),
  attachment_size INT,
  attachment_type VARCHAR(128),
  attachment_data_url LONGTEXT,
  attachment_hash VARCHAR(128),
  status ENUM('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED') NOT NULL DEFAULT 'OPEN',
  replies LONGTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_sender (sender_id),
  INDEX idx_ticket (ticket_number),
  INDEX idx_dept (recipient_department_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed Citizen Messages
INSERT INTO citizen_messages (
  id, ticket_number, sender_id, sender_name, sender_role, recipient_department_id, recipient_department_name,
  subject, category, priority, content, attachment_name, attachment_size, attachment_type, attachment_hash, status, replies
) VALUES
(
  'MSG-2026-001',
  'TKT-EDU-2026-90412',
  'CIT-10492',
  'Naman Jangir',
  'CITIZEN',
  'DEP-EDU',
  'Department of Higher Education',
  'Query Regarding National Merit Scholarship 2026 Application Disbursal',
  'SCHEME_HELP',
  'HIGH',
  'Respected Higher Education Officer, I submitted application APP-20481 with automated income certificate verification from GovLocker. Kindly confirm the estimated DBT timeline.',
  'Scholarship_Submission_Ack.pdf',
  245800,
  'application/pdf',
  'SHA256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069',
  'IN_PROGRESS',
  '[{"id":"REP-01","senderId":"USR-002","senderName":"Meera Iyer","senderRole":"OFFICER","departmentName":"Department of Higher Education","content":"Dear Citizen Naman Jangir, your auto-verified application is approved by the scrutiny officer. DBT release batch will be credited by 15th of next month.","timestamp":"2026-09-23T11:45:00Z"}]'
),
(
  'MSG-2026-002',
  'TKT-REV-2026-11849',
  'CIT-10492',
  'Naman Jangir',
  'CITIZEN',
  'DEP-REV',
  'Department of Revenue & Land Reforms',
  'Cryptographic Verification of Domicile Certificate',
  'DOCUMENT_ISSUE',
  'MEDIUM',
  'Hello Department Officer, I have verified the digital signature on my domicile certificate DOC-DOM-2026-89421. I need to know if an attested physical copy is also accepted at district offices.',
  'Domicile_Verification_Slip.pdf',
  182400,
  'application/pdf',
  'SHA256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  'OPEN',
  '[]'
)
ON DUPLICATE KEY UPDATE subject=VALUES(subject);
