class CarveOverlappingOnCallPeriods < ActiveRecord::Migration[8.1]
  def up
    OnCall::Period.override_source.order(:created_at).each do |period|
      OnCall::Shifts::Carve.call(starts_at: period.starts_at, ends_at: period.ends_at, except_period_id: period.id)
    end
  end

  def down
    raise ActiveRecord::IrreversibleMigration
  end
end
