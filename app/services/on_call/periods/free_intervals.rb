class OnCall::Periods::FreeIntervals
  Interval = Struct.new(:starts_at, :ends_at, keyword_init: true)

  def self.call(starts_at:, ends_at:)
    new(starts_at: starts_at, ends_at: ends_at).call
  end

  def initialize(starts_at:, ends_at:)
    @starts_at = starts_at
    @ends_at = ends_at
  end

  def call
    cursor = @starts_at
    intervals = []

    OnCall::Period.overlapping(@starts_at, @ends_at).order(:starts_at).each do |period|
      intervals << Interval.new(starts_at: cursor, ends_at: period.starts_at) if period.starts_at > cursor
      cursor = [cursor, period.ends_at].max
    end

    intervals << Interval.new(starts_at: cursor, ends_at: @ends_at) if cursor < @ends_at
    intervals
  end
end
