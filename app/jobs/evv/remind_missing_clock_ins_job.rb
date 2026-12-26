module Evv
  class RemindMissingClockInsJob < ApplicationJob
    queue_as :default

    def perform
      Evv::RemindMissingClockIns.call
    end
  end
end
