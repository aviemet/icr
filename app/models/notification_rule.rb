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
class NotificationRule < ApplicationRecord
  has_many :recipients,
    -> { order(:created_at, :id) },
    class_name: "NotificationRuleRecipient",
    inverse_of: :notification_rule,
    dependent: :destroy,
    autosave: true,
    index_errors: true

  validates :key, presence: true, uniqueness: true, inclusion: { in: ->(_rule) { Notifications::Catalog.rule_keys } }

  def self.for(key)
    find_by(key: key.to_s) || create_default(key)
  end

  def self.create_default(key)
    entry = Notifications::Catalog.fetch(key)
    create_or_find_by!(key: entry.key) do |rule|
      entry.default_recipients.each { |recipient| build_default_recipient(rule, recipient) }
    end
  end

  def self.build_default_recipient(rule, recipient)
    if recipient[:relationship]
      rule.recipients.build(relationship: recipient[:relationship], channels: recipient[:channels])
    else
      job_title = Employee::JobTitle.find_by(slug: recipient[:job_title_slug])
      rule.recipients.build(job_title:, channels: recipient[:channels]) if job_title
    end
  end
  private_class_method :build_default_recipient

  def entry
    Notifications::Catalog.fetch(key)
  end

  def offered_channels
    recipients.flat_map(&:channels).uniq
  end
end
