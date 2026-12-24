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
