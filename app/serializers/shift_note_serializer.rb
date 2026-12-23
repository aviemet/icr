# == Schema Information
#
# Table name: shift_notes
#
#  id               :uuid             not null, primary key
#  body             :text
#  client_response  :text
#  concern_reported :boolean          default(FALSE), not null
#  follow_up_notes  :text
#  status           :string           default("draft"), not null
#  submitted_at     :datetime
#  created_at       :datetime         not null
#  updated_at       :datetime         not null
#  client_id        :uuid
#  shift_id         :uuid             not null
#
# Indexes
#
#  index_shift_notes_on_client_id                (client_id)
#  index_shift_notes_on_shift_id                 (shift_id)
#  index_shift_notes_on_shift_id_and_client_id   (shift_id,client_id) UNIQUE
#  index_shift_notes_on_shift_id_without_client  (shift_id) UNIQUE WHERE (client_id IS NULL)
#  index_shift_notes_on_status                   (status)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (shift_id => shifts.id)
#
class ShiftNoteSerializer < ApplicationSerializer
  attributes(
    :id,
    :shift_id,
    :client_id,
    :body,
    :client_response,
    :concern_reported,
    :follow_up_notes,
    :status,
    :submitted_at,
    :updated_at,
  )

  attribute :submitted_late, type: :boolean do
    @object.submitted_late?
  end
end
