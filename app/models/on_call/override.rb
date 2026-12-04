# == Schema Information
#
# Table name: on_call_overrides
#
#  id          :uuid             not null, primary key
#  ends_at     :datetime         not null
#  reason      :text
#  starts_at   :datetime         not null
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  employee_id :uuid             not null
#
# Indexes
#
#  index_on_call_overrides_on_employee_id  (employee_id)
#
# Foreign Keys
#
#  fk_rails_...  (employee_id => employees.id)
#
class OnCall::Override < ApplicationRecord
  self.table_name = "on_call_overrides"

  belongs_to :employee, class_name: "Employee"

  has_one :period, class_name: "OnCall::Period", inverse_of: :override, dependent: :destroy

  validates :starts_at, :ends_at, presence: true
  validate :ends_after_starts

  scope :ordered, -> { order(:starts_at) }

  private

  def ends_after_starts
    return if starts_at.blank? || ends_at.blank?
    return if ends_at > starts_at

    errors.add(:ends_at, "must be after the start")
  end
end
