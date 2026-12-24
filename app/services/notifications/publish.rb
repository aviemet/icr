# frozen_string_literal: true

module Notifications
  class Publish
    def self.call(...)
      new(...).call
    end

    def initialize(rule:, kind:, severity:, title:, dedupe_key:, context: {}, recipients: nil, body: nil, href: nil,
                   subject: nil, escalation_level: 0, requires_acknowledgement: false, mailer: nil)
      @rule = NotificationRule.for(rule)
      @context = context
      @recipients = recipients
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
      @mailer = mailer || ->(notification) { NotificationMailer.with(notification:).alert }
    end

    def call
      return [] unless rule.enabled?

      channels_by_user = recipients || Notifications::Audience.call(rule, **context)
      preferences = NotificationPreference.where(rule_key: rule.key, user_id: channels_by_user.keys.map(&:id)).index_by(&:user_id)

      channels_by_user.filter_map { |user, channels| publish_to(user, effective_channels(channels, preferences[user.id])) }
    end

    private

    attr_reader :rule, :context, :recipients, :attributes, :dedupe_key, :mailer

    def effective_channels(channels, preference)
      muted = Array(preference&.muted_channels) & Notifications::Catalog::USER_MUTABLE_CHANNELS
      channels - muted
    end

    def publish_to(user, channels)
      bell = channels.include?("bell") || attributes[:requires_acknowledgement]
      notification = Notification.create!(user:, dedupe_key:, read_at: bell ? nil : Time.current, **attributes)
      deliver_email(notification) if channels.include?("email")
      Notifications::SmsDelivery.call(notification) if channels.include?("sms")
      notification
    rescue ActiveRecord::RecordNotUnique, ActiveRecord::RecordInvalid
      nil
    end

    def deliver_email(notification)
      queued = Notifications::Deliver.call(recipients: [notification.user]) { |_user| mailer.call(notification) }
      notification.update_column(:emailed_at, Time.current) if queued.any? # rubocop:disable Rails/SkipsModelValidations
    end
  end
end
