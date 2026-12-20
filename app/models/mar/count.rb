# == Schema Information
#
# Table name: mar_counts
#
#  id            :uuid             not null, primary key
#  notes         :text
#  occurred_at   :datetime         not null
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#  client_id     :uuid             not null
#  counted_by_id :uuid             not null
#  shift_id      :uuid
#  witness_id    :uuid             not null
#
# Indexes
#
#  index_mar_counts_on_client_id      (client_id)
#  index_mar_counts_on_counted_by_id  (counted_by_id)
#  index_mar_counts_on_shift_id       (shift_id)
#  index_mar_counts_on_witness_id     (witness_id)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (counted_by_id => employees.id)
#  fk_rails_...  (shift_id => shifts.id)
#  fk_rails_...  (witness_id => employees.id)
#
class Mar::Count < ApplicationRecord
  encrypts :notes

  belongs_to :client
  belongs_to :counted_by, class_name: "Employee"
  belongs_to :witness, class_name: "Employee"
  belongs_to :shift, optional: true

  has_many :lines, class_name: "Mar::CountLine", inverse_of: :count, dependent: :restrict_with_error

  validates :occurred_at, presence: true
  validate :witness_differs_from_counter

  scope :ordered, -> { order(occurred_at: :desc) }

  def readonly?
    persisted? || super
  end

  before_destroy { throw(:abort) }

  def discrepancy?
    lines.any?(&:discrepancy?)
  end

  private

  def witness_differs_from_counter
    return if witness_id.blank? || witness_id != counted_by_id

    errors.add(:witness, :same_as_counter)
  end
end
