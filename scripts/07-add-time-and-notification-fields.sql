-- เพิ่มฟิลด์เวลาในตาราง transactions
ALTER TABLE transactions 
ADD COLUMN IF NOT EXISTS transaction_time TIME DEFAULT CURRENT_TIME;

-- เพิ่มฟิลด์การตั้งค่าการแจ้งเตือนในตาราง user_profiles
ALTER TABLE user_profiles 
ADD COLUMN IF NOT EXISTS notification_enabled BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS notification_time TIME DEFAULT '20:00:00';

-- อัพเดท created_at เพื่อแสดงเวลาด้วย
ALTER TABLE transactions 
ALTER COLUMN created_at SET DEFAULT NOW();

-- สร้าง index สำหรับการค้นหาที่เร็วขึ้น
CREATE INDEX IF NOT EXISTS idx_transactions_time ON transactions(transaction_time);
CREATE INDEX IF NOT EXISTS idx_transactions_date_time ON transactions(transaction_date, transaction_time);
