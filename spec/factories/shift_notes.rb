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
FactoryBot.define do
  factory :shift_note do
    shift
    body { "Assisted client with meal prep and evening routine." }
    status { "draft" }

    trait :submitted do
      status { "submitted" }
      submitted_at { Time.current }
    end
  end
end
