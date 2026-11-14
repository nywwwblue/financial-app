-- Function to create user profile and default categories when new user signs up
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Create user profile
  INSERT INTO public.user_profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );

  -- Create default income categories
  INSERT INTO public.categories (user_id, name, type, icon, color, is_default)
  VALUES
    (NEW.id, 'เงินเดือน', 'income', '💼', '#10b981', true),
    (NEW.id, 'ค่าจ้างฟรีแลนซ์', 'income', '💻', '#059669', true),
    (NEW.id, 'รายได้จากการลงทุน', 'income', '📈', '#34d399', true),
    (NEW.id, 'รายได้อื่นๆ', 'income', '💰', '#6ee7b7', true);

  -- Create default expense categories
  INSERT INTO public.categories (user_id, name, type, icon, color, is_default)
  VALUES
    (NEW.id, 'อาหาร', 'expense', '🍜', '#ef4444', true),
    (NEW.id, 'การเดินทาง', 'expense', '🚗', '#f97316', true),
    (NEW.id, 'ค่าเช่า/บ้าน', 'expense', '🏠', '#f59e0b', true),
    (NEW.id, 'ช้อปปิ้ง', 'expense', '🛍️', '#ec4899', true),
    (NEW.id, 'ความบันเทิง', 'expense', '🎬', '#8b5cf6', true),
    (NEW.id, 'สุขภาพ/การแพทย์', 'expense', '🏥', '#06b6d4', true),
    (NEW.id, 'ค่าน้ำ-ค่าไฟ', 'expense', '💡', '#eab308', true),
    (NEW.id, 'การศึกษา', 'expense', '📚', '#3b82f6', true),
    (NEW.id, 'ค่าใช้จ่ายอื่นๆ', 'expense', '📝', '#64748b', true);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
