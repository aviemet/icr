class AlignShiftTemplateWeekdaysWithWday < ActiveRecord::Migration[8.0]
  def up
    execute <<~SQL.squish
      UPDATE shift_template_entries
      SET day_of_week = (day_of_week + 1) % 7
      WHERE day_of_week IS NOT NULL
    SQL
  end

  def down
    execute <<~SQL.squish
      UPDATE shift_template_entries
      SET day_of_week = (day_of_week + 6) % 7
      WHERE day_of_week IS NOT NULL
    SQL
  end
end
