# == Schema Information
#
# Table name: notifications
#
#  id                       :uuid             not null, primary key
#  acknowledged_at          :datetime
#  body                     :text
#  dedupe_key               :string           not null
#  emailed_at               :datetime
#  escalation_level         :integer          default(0), not null
#  href                     :string
#  kind                     :string           not null
#  read_at                  :datetime
#  requires_acknowledgement :boolean          default(FALSE), not null
#  severity                 :string           not null
#  subject_type             :string
#  title                    :text             not null
#  created_at               :datetime         not null
#  updated_at               :datetime         not null
#  subject_id               :uuid
#  user_id                  :uuid             not null
#
# Indexes
#
#  index_notifications_on_subject                 (subject_type,subject_id)
#  index_notifications_on_user_id                 (user_id)
#  index_notifications_on_user_id_and_dedupe_key  (user_id,dedupe_key) UNIQUE
#  index_notifications_on_user_id_and_read_at     (user_id,read_at)
#
# Foreign Keys
#
#  fk_rails_...  (user_id => users.id)
#
class NotificationSerializer < ApplicationSerializer
  attributes(
    :kind,
    :severity,
    :title,
    :body,
    :href,
    :escalation_level,
    :requires_acknowledgement,
    :read_at,
    :acknowledged_at,
  )
end
