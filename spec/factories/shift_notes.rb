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
FactoryBot.define do
  factory :shift_note do
    shift
    client { shift&.calendar_event&.clients&.first }
    body { "Assisted client with meal prep and evening routine." }
    client_response { "Client was engaged and in good spirits." }
    status { "draft" }

    trait :submitted do
      status { "submitted" }
      submitted_at { Time.current }
      attestation { true }
    end
  end
end
