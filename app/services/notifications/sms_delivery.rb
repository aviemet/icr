# frozen_string_literal: true

module Notifications
  class SmsDelivery
    def self.call(_notification)
      false
    end
  end
end
