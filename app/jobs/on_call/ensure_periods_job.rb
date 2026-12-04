class OnCall::EnsurePeriodsJob < ApplicationJob
  queue_as :default

  def perform
    OnCall::Rotation::AutoAdd.call
    OnCall::Periods::EnsureThrough.call(now: Time.current)
  end
end
