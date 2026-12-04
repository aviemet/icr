class OnCall::Shifts::Destroy
  def self.call(period:)
    new(period: period).call
  end

  def initialize(period:)
    @period = period
  end

  def call
    unless @period.override_source?
      return OnCall::Shifts::Result.failure(base: "Rotation shifts change by editing their times or assigning someone else")
    end

    calls = @period.log_entries.count
    if calls.positive?
      return OnCall::Shifts::Result.failure(base: "#{calls} #{'call'.pluralize(calls)} logged on this shift. Change its times instead")
    end

    @period.override.destroy!
    OnCall::Shifts::Result.success(nil)
  end
end
