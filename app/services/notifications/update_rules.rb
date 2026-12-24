# frozen_string_literal: true

module Notifications
  class UpdateRules
    def self.call(attributes_by_key)
      new(attributes_by_key).call
    end

    def initialize(attributes_by_key)
      @attributes_by_key = attributes_by_key.to_h.stringify_keys
    end

    def call
      NotificationRule.transaction do
        attributes_by_key.map { |key, attributes| update_rule(NotificationRule.for(key), attributes.to_h.stringify_keys) }
      end
    end

    private

    attr_reader :attributes_by_key

    def update_rule(rule, attributes)
      rule.enabled = ActiveModel::Type::Boolean.new.cast(attributes["enabled"]) if attributes.key?("enabled")
      replace_recipients(rule, Array(attributes["recipients"])) if attributes.key?("recipients")
      rule.save!
      rule
    end

    def replace_recipients(rule, recipients)
      rule.recipients.destroy_all
      recipients.each do |recipient|
        recipient = recipient.to_h.stringify_keys
        rule.recipients.build(
          relationship: recipient["relationship"].presence,
          job_title_id: recipient["job_title_id"].presence,
          channels: Array(recipient["channels"]).compact_blank.uniq,
        )
      end
    end
  end
end
