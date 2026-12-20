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
class ShiftNote < ApplicationRecord
  encrypts :body

  STATUSES = %w[draft submitted].freeze

  belongs_to :shift, inverse_of: :shift_note

  validates :shift_id, uniqueness: true
  validates :status, presence: true, inclusion: { in: STATUSES }
  validates :body, presence: true, if: :submitted?

  before_save :stamp_submitted_at

  def draft?
    status == "draft"
  end

  def submitted?
    status == "submitted"
  end

  private

  def stamp_submitted_at
    if submitted?
      self.submitted_at ||= Time.current
    else
      self.submitted_at = nil
    end
  end
end
