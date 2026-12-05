# frozen_string_literal: true

# == Schema Information
#
# Table name: shift_scheduling_notices
#
#  id                 :uuid             not null, primary key
#  acknowledged_at    :datetime
#  double_time_hours  :decimal(8, 2)
#  explanation        :text             not null
#  gap_minutes        :integer
#  kinds              :string           default([]), not null, is an Array
#  overtime_hours     :decimal(8, 2)
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#  acknowledged_by_id :uuid
#  created_by_id      :uuid             not null
#  shift_id           :uuid             not null
#
# Indexes
#
#  index_shift_scheduling_notices_on_acknowledged_at     (acknowledged_at)
#  index_shift_scheduling_notices_on_acknowledged_by_id  (acknowledged_by_id)
#  index_shift_scheduling_notices_on_created_by_id       (created_by_id)
#  index_shift_scheduling_notices_on_kinds               (kinds) USING gin
#  index_shift_scheduling_notices_on_shift_id            (shift_id) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (acknowledged_by_id => users.id)
#  fk_rails_...  (created_by_id => users.id)
#  fk_rails_...  (shift_id => shifts.id)
#
class ShiftSchedulingNotice < ApplicationRecord
  KINDS = %w(gap overtime).freeze

  belongs_to :shift
  belongs_to :created_by, class_name: "User"
  belongs_to :acknowledged_by, class_name: "User", optional: true

  validates :explanation, presence: true
  validates :kinds, presence: true
  validate :kinds_must_be_known

  scope :unacknowledged_overtime, -> {
    where("kinds @> ARRAY[?]::varchar[]", "overtime").where(acknowledged_at: nil)
  }

  def overtime?
    kinds.include?("overtime")
  end

  def gap?
    kinds.include?("gap")
  end

  def acknowledged?
    acknowledged_at.present?
  end

  def acknowledge!(user)
    return self if acknowledged?

    update!(acknowledged_at: Time.current, acknowledged_by: user)
    self
  end

  private

  def kinds_must_be_known
    unknown = Array(kinds) - KINDS
    return if unknown.empty?

    errors.add(:kinds, :invalid)
  end
end
