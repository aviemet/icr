# == Schema Information
#
# Table name: notification_rule_recipients
#
#  id                   :uuid             not null, primary key
#  channels             :string           default([]), not null, is an Array
#  relationship         :string
#  created_at           :datetime         not null
#  updated_at           :datetime         not null
#  job_title_id         :uuid
#  notification_rule_id :uuid             not null
#
# Indexes
#
#  index_notification_rule_recipients_on_job_title             (notification_rule_id,job_title_id) UNIQUE WHERE (job_title_id IS NOT NULL)
#  index_notification_rule_recipients_on_job_title_id          (job_title_id)
#  index_notification_rule_recipients_on_notification_rule_id  (notification_rule_id)
#  index_notification_rule_recipients_on_relationship          (notification_rule_id,relationship) UNIQUE WHERE (relationship IS NOT NULL)
#
# Foreign Keys
#
#  fk_rails_...  (job_title_id => job_titles.id) ON DELETE => cascade
#  fk_rails_...  (notification_rule_id => notification_rules.id) ON DELETE => cascade
#
class NotificationRuleRecipient < ApplicationRecord
  belongs_to :notification_rule, inverse_of: :recipients
  belongs_to :job_title, class_name: "Employee::JobTitle", optional: true

  validate :one_target
  validate :relationship_allowed
  validate :channels_allowed

  def target_key
    relationship.presence || "job_title:#{job_title_id}"
  end

  private

  def entry
    Notifications::Catalog::ENTRIES[notification_rule&.key]
  end

  def one_target
    errors.add(:base, :one_target) if relationship.blank? == job_title_id.blank?
  end

  def relationship_allowed
    return if relationship.blank? || entry.nil?

    errors.add(:relationship, :inclusion) if entry.relationships.exclude?(relationship)
  end

  def channels_allowed
    errors.add(:channels, :inclusion) if (channels - Notifications::Catalog::CHANNELS).any?
    errors.add(:channels, :bell_required) if entry&.locked_bell && channels.exclude?("bell")
  end
end
