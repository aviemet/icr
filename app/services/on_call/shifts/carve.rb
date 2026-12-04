class OnCall::Shifts::Carve
  def self.call(starts_at:, ends_at:, except_period_id: nil)
    new(starts_at: starts_at, ends_at: ends_at, except_period_id: except_period_id).call
  end

  def initialize(starts_at:, ends_at:, except_period_id: nil)
    @starts_at = starts_at
    @ends_at = ends_at
    @except_period_id = except_period_id
  end

  def call
    rows = overlapped_rows
    blocked = rows.select { |row| consumed?(row) && row.log_entries.exists? }
    return blocked_message(blocked.first) if blocked.any?

    rows.each { |row| carve(row) }
    nil
  end

  private

  def overlapped_rows
    scope = OnCall::Period.overlapping(@starts_at, @ends_at).includes(:override, employee: :person).order(:starts_at)
    scope = scope.where.not(id: @except_period_id) if @except_period_id
    scope.to_a
  end

  def consumed?(row)
    row.starts_at >= @starts_at && row.ends_at <= @ends_at
  end

  def blocked_message(row)
    count = row.log_entries.count
    "#{count} #{'call'.pluralize(count)} logged on #{row.employee.person.name}'s shift. Change that shift's times instead"
  end

  def carve(row)
    keeps_start = row.starts_at < @starts_at
    keeps_end = row.ends_at > @ends_at
    original_end = row.ends_at

    if consumed?(row)
      remove(row)
    elsif keeps_start && keeps_end
      resize(row, ends_at: @starts_at)
      split_off(row, starts_at: @ends_at, ends_at: original_end)
    elsif keeps_start
      resize(row, ends_at: @starts_at)
    else
      resize(row, starts_at: @ends_at)
    end
  end

  def remove(row)
    row.override ? row.override.destroy! : row.destroy!
  end

  def resize(row, window)
    row.update!(window)
    row.override&.update!(window)
  end

  def split_off(row, starts_at:, ends_at:)
    override = row.override && OnCall::Override.create!(
      employee: row.employee,
      reason: row.override.reason,
      starts_at: starts_at,
      ends_at: ends_at,
    )
    piece = OnCall::Period.create!(
      source: row.source,
      employee: row.employee,
      phone: row.phone,
      override: override,
      starts_at: starts_at,
      ends_at: ends_at,
    )
    OnCall::LogEntry.where(on_call_period_id: row.id, occurred_at: starts_at..).update_all(on_call_period_id: piece.id) # rubocop:disable Rails/SkipsModelValidations
  end
end
