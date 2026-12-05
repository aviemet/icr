# frozen_string_literal: true

module Notifications
  class Deliver
    def self.call(recipients:, &)
      new(recipients: recipients).call(&)
    end

    def initialize(recipients:)
      @recipients = Array(recipients)
    end

    def call(&block)
      queued = []
      recipients.each do |recipient|
        next if email_for(recipient).blank?

        message = block.call(recipient)
        next if message.nil?

        message.deliver_later
        queued << recipient
      end
      queued
    end

    private

    attr_reader :recipients

    def email_for(recipient)
      case recipient
      when String
        recipient
      when User
        recipient.email
      else
        recipient.try(:email)
      end
    end
  end
end
