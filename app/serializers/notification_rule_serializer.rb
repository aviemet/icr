# == Schema Information
#
# Table name: notification_rules
#
#  id         :uuid             not null, primary key
#  enabled    :boolean          default(TRUE), not null
#  key        :string           not null
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
# Indexes
#
#  index_notification_rules_on_key  (key) UNIQUE
#
class NotificationRuleSerializer < ApplicationSerializer
  attributes(
    :key,
    :enabled,
  )

  attribute :offered_channels, type: "string[]" do
    @object.offered_channels
  end
end
