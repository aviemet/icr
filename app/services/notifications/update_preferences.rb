# frozen_string_literal: true

module Notifications
  class UpdatePreferences
    def self.call(user:, received_channels_by_key:)
      new(user:, received_channels_by_key:).call
    end

    def initialize(user:, received_channels_by_key:)
      @user = user
      @received_channels_by_key = received_channels_by_key.to_h.stringify_keys
    end

    def call
      NotificationPreference.transaction do
        received_channels_by_key.each { |key, received| update_preference(key, Array(received).map(&:to_s)) }
      end
    end

    private

    attr_reader :user, :received_channels_by_key

    def update_preference(key, received)
      offered = NotificationRule.for(key).offered_channels & Catalog::USER_MUTABLE_CHANNELS
      preference = user.notification_preferences.find_or_initialize_by(rule_key: key)
      muted = ((preference.muted_channels - offered) + (offered - received)).uniq

      if muted.empty?
        preference.destroy! if preference.persisted?
      else
        preference.update!(muted_channels: muted)
      end
    end
  end
end
