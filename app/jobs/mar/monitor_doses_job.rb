class Mar::MonitorDosesJob < ApplicationJob
  queue_as :default

  def perform
    Mar::MonitorDoses.call
  end
end
