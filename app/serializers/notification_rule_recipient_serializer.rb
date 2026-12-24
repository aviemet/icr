class NotificationRuleRecipientSerializer < ApplicationSerializer
  attributes(
    relationship: { type: :string, optional: true },
    job_title_id: { type: :string, optional: true },
    channels: { type: "string[]" },
  )
end
