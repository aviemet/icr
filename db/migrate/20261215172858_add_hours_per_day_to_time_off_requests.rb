# frozen_string_literal: true

class AddHoursPerDayToTimeOffRequests < ActiveRecord::Migration[8.1]
  def up
    add_column :time_off_requests, :hours_per_day, :decimal, precision: 8, scale: 2

    zone = connection.quote(Time.zone.tzinfo.name)
    say_with_time "backfill hours_per_day" do
      execute <<~SQL.squish
        UPDATE time_off_requests
        SET hours_per_day = ROUND(
          hours / GREATEST(
            (
              DATE(timezone(#{zone}, ends_at)) -
              DATE(timezone(#{zone}, starts_at))
            ) + 1,
            1
          ),
          2
        )
        WHERE hours_per_day IS NULL
      SQL
    end

    change_column_null :time_off_requests, :hours_per_day, false
  end

  def down
    remove_column :time_off_requests, :hours_per_day
  end
end
