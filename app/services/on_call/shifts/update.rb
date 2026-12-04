class OnCall::Shifts::Update
  WINDOW_KEYS = %i[starts_at ends_at].freeze

  def self.call(period:, attributes:)
    new(period: period, attributes: attributes).call
  end

  def initialize(period:, attributes:)
    @period = period
    @window = attributes.to_h.symbolize_keys.slice(*WINDOW_KEYS)
  end

  def call
    ActiveRecord::Base.transaction do
      @period.assign_attributes(@window)
      return OnCall::Shifts::Result.from_record(@period) unless @period.save

      @period.override&.update!(starts_at: @period.starts_at, ends_at: @period.ends_at)
    end

    OnCall::Shifts::Result.success(@period)
  end
end
