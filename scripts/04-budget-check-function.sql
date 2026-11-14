-- Function to check budget and create alerts
CREATE OR REPLACE FUNCTION check_budget_and_alert()
RETURNS void AS $$
DECLARE
  budget_record RECORD;
  spent_amount DECIMAL;
  budget_percentage INTEGER;
BEGIN
  FOR budget_record IN 
    SELECT b.*, c.name as category_name
    FROM budgets b
    LEFT JOIN categories c ON b.category_id = c.id
    WHERE b.is_active = true
  LOOP
    -- Calculate spent amount for the budget period
    IF budget_record.category_id IS NOT NULL THEN
      -- Category-specific budget
      SELECT COALESCE(SUM(amount), 0) INTO spent_amount
      FROM transactions
      WHERE user_id = budget_record.user_id
        AND category_id = budget_record.category_id
        AND type = 'expense'
        AND transaction_date >= budget_record.start_date
        AND (budget_record.end_date IS NULL OR transaction_date <= budget_record.end_date);
    ELSE
      -- Overall budget
      SELECT COALESCE(SUM(amount), 0) INTO spent_amount
      FROM transactions
      WHERE user_id = budget_record.user_id
        AND type = 'expense'
        AND transaction_date >= budget_record.start_date
        AND (budget_record.end_date IS NULL OR transaction_date <= budget_record.end_date);
    END IF;
    
    budget_percentage := (spent_amount / budget_record.amount * 100)::INTEGER;
    
    -- Check if alert should be created
    IF budget_percentage >= 100 THEN
      -- Budget exceeded
      INSERT INTO notifications (user_id, type, title, message, related_budget_id)
      VALUES (
        budget_record.user_id,
        'budget_exceeded',
        'เกินงบประมาณแล้ว!',
        CASE 
          WHEN budget_record.category_id IS NOT NULL THEN
            'คุณใช้จ่ายใน "' || budget_record.category_name || '" เกินงบประมาณ ' || budget_percentage || '%'
          ELSE
            'คุณใช้จ่ายเกินงบประมาณรวม ' || budget_percentage || '%'
        END,
        budget_record.id
      )
      ON CONFLICT DO NOTHING;
    ELSIF budget_percentage >= budget_record.alert_threshold THEN
      -- Budget warning
      INSERT INTO notifications (user_id, type, title, message, related_budget_id)
      VALUES (
        budget_record.user_id,
        'budget_alert',
        'ใกล้ถึงงบประมาณแล้ว',
        CASE 
          WHEN budget_record.category_id IS NOT NULL THEN
            'คุณใช้จ่ายใน "' || budget_record.category_name || '" ไปแล้ว ' || budget_percentage || '% ของงบประมาณ'
          ELSE
            'คุณใช้จ่ายไปแล้ว ' || budget_percentage || '% ของงบประมาณรวม'
        END,
        budget_record.id
      )
      ON CONFLICT DO NOTHING;
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to check budget after transaction insert/update
CREATE OR REPLACE FUNCTION trigger_budget_check()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM check_budget_and_alert();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS check_budget_after_transaction ON transactions;
CREATE TRIGGER check_budget_after_transaction
  AFTER INSERT OR UPDATE ON transactions
  FOR EACH STATEMENT EXECUTE FUNCTION trigger_budget_check();
