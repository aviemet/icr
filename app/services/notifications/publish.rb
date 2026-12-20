# frozen_string_literal: true

module Notifications
  class Publish
    def self.call(...)
      new(...).call
    end

    def initialize(users:, kind:, severity:, title:, dedupe_key:, body: nil, href: nil, subject: nil,
                   escalation_level: 0, requires_acknowledgement: false, email: true)
      @users = Array(users).compact.uniq
      @attributes = {
        kind: kind.to_s,
        severity: severity.to_s,
        title:,
        body:,
        href:,
        subject:,
        escalation_level:,
        requires_acknowledgement:,
      }
      @dedupe_key = dedupe_key
      @email = email
    end

    def call
      users.filter_map { |user| publish_to(user) }
    end

    private

    attr_reader :users, :attributes, :dedupe_key, :email

    def publish_to(user)
      notification = Notification.create!(user:, dedupe_key:, **attributes)
      deliver_email(notification)
      notification
    rescue ActiveRecord::RecordNotUnique, ActiveRecord::RecordInvalid
      nil
    end

    def deliver_email(notification)
      return unless email

      queued = Notifications::Deliver.call(recipients: [notification.user]) { |_user|
        NotificationMailer.with(notification:).alert
      }
      notification.update_column(:emailed_at, Time.current) if queued.any? # rubocop:disable Rails/SkipsModelValidations
    end
  end
end
