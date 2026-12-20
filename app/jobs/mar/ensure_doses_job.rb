class Mar::EnsureDosesJob < ApplicationJob
  queue_as :default

  def perform
    Mar::EnsureDoses.call
  end
end
