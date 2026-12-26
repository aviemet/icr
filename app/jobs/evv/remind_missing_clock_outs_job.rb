module Evv
  class RemindMissingClockOutsJob < ApplicationJob
    queue_as :default

    def perform
      Evv::RemindMissingClockOuts.call
    end
  end
end
