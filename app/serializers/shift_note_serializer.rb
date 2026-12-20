# == Schema Information
#
# Table name: shift_notes
#
#  id           :uuid             not null, primary key
#  body         :text
#  status       :string           default("draft"), not null
#  submitted_at :datetime
#  created_at   :datetime         not null
#  updated_at   :datetime         not null
#  shift_id     :uuid             not null
#
# Indexes
#
#  index_shift_notes_on_shift_id  (shift_id) UNIQUE
#  index_shift_notes_on_status    (status)
#
# Foreign Keys
#
#  fk_rails_...  (shift_id => shifts.id)
#
class ShiftNoteSerializer < ApplicationSerializer
  attributes(
    :id,
    :shift_id,
    :body,
    :status,
    :submitted_at,
    :updated_at,
  )
end
