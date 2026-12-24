# == Schema Information
#
# Table name: notification_preferences
#
#  id             :uuid             not null, primary key
#  muted_channels :string           default([]), not null, is an Array
#  rule_key       :string           not null
#  created_at     :datetime         not null
#  updated_at     :datetime         not null
#  user_id        :uuid             not null
#
# Indexes
#
#  index_notification_preferences_on_user_id               (user_id)
#  index_notification_preferences_on_user_id_and_rule_key  (user_id,rule_key) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (user_id => users.id) ON DELETE => cascade
#
class NotificationPreference < ApplicationRecord
  belongs_to :user

  validates :rule_key, inclusion: { in: ->(_preference) { Notifications::Catalog.rule_keys } }, uniqueness: { scope: :user_id }
  validate :muted_channels_allowed

  private

  def muted_channels_allowed
    return if (muted_channels - Notifications::Catalog::USER_MUTABLE_CHANNELS).empty?

    errors.add(:muted_channels, :inclusion)
  end
end
