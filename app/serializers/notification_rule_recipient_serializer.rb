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
class NotificationRuleRecipientSerializer < ApplicationSerializer
  attributes(
    relationship: { type: :string, optional: true },
    job_title_id: { type: :string, optional: true },
    channels: { type: "string[]" },
  )
end
