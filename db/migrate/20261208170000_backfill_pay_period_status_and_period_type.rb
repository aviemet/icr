class BackfillPayPeriodStatusAndPeriodType < ActiveRecord::Migration[8.0]
  def up
    say_with_time "backfill pay_periods.status and period_type" do
      open_status = 0
      finalized_status = 2
      period_types = {
        "weekly" => 0,
        "bi_weekly" => 1,
        "semi_monthly" => 2,
        "monthly" => 3,
      }
      default_period_type = period_types.fetch(
        Setting.payroll_period_type,
        period_types.fetch("semi_monthly"),
      )

      execute <<~SQL.squish
        UPDATE pay_periods
        SET status = CASE
          WHEN finalized_at IS NOT NULL THEN #{finalized_status}
          ELSE #{open_status}
        END
        WHERE status IS NULL
           OR status NOT IN (#{open_status}, 1, #{finalized_status})
      SQL

      execute <<~SQL.squish
        UPDATE pay_periods
        SET period_type = #{default_period_type}
        WHERE period_type IS NULL
           OR period_type NOT IN (0, 1, 2, 3)
      SQL
    end
  end

  def down
    # irreversible data backfill
  end
end
