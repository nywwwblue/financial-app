-- Function to create default categories for new users
CREATE OR REPLACE FUNCTION create_default_categories_for_user(p_user_id UUID)
RETURNS void AS $$
BEGIN
  -- Default expense categories
  INSERT INTO categories (user_id, name, type, icon, color, is_default) VALUES
    (p_user_id, 'อาหารและเครื่องดื่ม', 'expense', '🍔', '#ef4444', true),
    (p_user_id, 'ค่าเดินทาง', 'expense', '🚗', '#f59e0b', true),
    (p_user_id, 'ช้อปปิ้ง', 'expense', '🛍️', '#ec4899', true),
    (p_user_id, 'บิลและค่าบริการ', 'expense', '💳', '#8b5cf6', true),
    (p_user_id, 'สุขภาพ', 'expense', '💊', '#06b6d4', true),
    (p_user_id, 'ความบันเทิง', 'expense', '🎬', '#10b981', true),
    (p_user_id, 'การศึกษา', 'expense', '📚', '#3b82f6', true),
    (p_user_id, 'อื่นๆ', 'expense', '📦', '#6b7280', true)
  ON CONFLICT (user_id, name, type) DO NOTHING;
  
  -- Default income categories
  INSERT INTO categories (user_id, name, type, icon, color, is_default) VALUES
    (p_user_id, 'เงินเดือน', 'income', '💰', '#10b981', true),
    (p_user_id, 'โบนัส', 'income', '🎁', '#f59e0b', true),
    (p_user_id, 'รายได้เสริม', 'income', '💼', '#3b82f6', true),
    (p_user_id, 'เงินลงทุน', 'income', '📈', '#8b5cf6', true),
    (p_user_id, 'อื่นๆ', 'income', '💵', '#6b7280', true)
  ON CONFLICT (user_id, name, type) DO NOTHING;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Create user profile
  INSERT INTO user_profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
  
  -- Create default categories
  PERFORM create_default_categories_for_user(NEW.id);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to automatically create profile and categories for new users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
