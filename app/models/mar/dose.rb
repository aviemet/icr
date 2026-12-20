# == Schema Information
#
# Table name: mar_doses
#
#  id                 :uuid             not null, primary key
#  due_at             :datetime         not null
#  escalation_level   :integer          default(0), not null
#  resolved_at        :datetime
#  review_notes       :text
#  reviewed_at        :datetime
#  status             :integer          default("pending"), not null
#  window_ends_at     :datetime         not null
#  window_starts_at   :datetime         not null
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#  client_id          :uuid             not null
#  hospital_visit_id  :uuid
#  incident_report_id :uuid
#  prescription_id    :uuid             not null
#  schedule_id        :uuid             not null
#
# Indexes
#
#  index_mar_doses_on_client_id_and_due_at       (client_id,due_at)
#  index_mar_doses_on_hospital_visit_id          (hospital_visit_id)
#  index_mar_doses_on_incident_report_id         (incident_report_id)
#  index_mar_doses_on_prescription_id            (prescription_id)
#  index_mar_doses_on_schedule_id                (schedule_id)
#  index_mar_doses_on_schedule_id_and_due_at     (schedule_id,due_at) UNIQUE
#  index_mar_doses_on_status_and_window_ends_at  (status,window_ends_at)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (hospital_visit_id => client_hospital_visits.id)
#  fk_rails_...  (incident_report_id => incident_reports.id)
#  fk_rails_...  (prescription_id => prescriptions.id)
#  fk_rails_...  (schedule_id => mar_schedules.id)
#
class Mar::Dose < ApplicationRecord
  encrypts :review_notes

  enum :status, {
    pending: 0,
    given: 1,
    refused: 2,
    held: 3,
    not_available: 4,
    client_away: 5,
    missed: 6,
  }

  ESCALATION_LEVELS = { none: 0, attendant: 1, facilitators: 2, on_call: 3 }.freeze
  STATUS_CODES = {
    "pending" => "",
    "given" => "G",
    "refused" => "R",
    "held" => "H",
    "not_available" => "NA",
    "client_away" => "A",
    "missed" => "M",
  }.freeze

  belongs_to :prescription
  belongs_to :schedule, class_name: "Mar::Schedule", inverse_of: :doses
  belongs_to :client
  belongs_to :incident_report, optional: true
  belongs_to :hospital_visit, class_name: "Client::HospitalVisit", optional: true

  has_many :administrations, class_name: "Mar::Administration", inverse_of: :dose, dependent: :restrict_with_error

  validates :due_at, :window_starts_at, :window_ends_at, presence: true

  before_destroy :prevent_destroy_unless_pending

  scope :ordered, -> { order(:due_at) }
  scope :between, ->(range_start, range_end) { where(due_at: range_start...range_end) }
  scope :overdue_at, ->(time) { pending.where(window_ends_at: ...time) }
  scope :open_at, ->(time) { pending.where(window_starts_at: ..time).where(window_ends_at: time..) }
  scope :needing_review, -> { missed.where(reviewed_at: nil) }
  scope :includes_board, -> {
    includes(
      prescription: [:medication, :dosage],
      administrations: [{ administered_by: :person }, { witness: :person }],
    )
  }

  def overdue?(at = Time.current)
    pending? && window_ends_at < at
  end

  def resolved?
    !pending?
  end

  def current_administration
    administrations.select(&:effective?).max_by(&:created_at)
  end

  def reviewed?
    reviewed_at.present?
  end

  private

  def prevent_destroy_unless_pending
    return if pending? && administrations.none?

    errors.add(:base, :undeletable)
    throw(:abort)
  end
end
