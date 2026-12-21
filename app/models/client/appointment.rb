# == Schema Information
#
# Table name: client_appointments
#
#  id                        :uuid             not null, primary key
#  appointment_at            :datetime         not null
#  clinician_findings        :text
#  clinician_recommendations :text
#  follow_up_instructions    :text
#  follow_up_on              :date
#  location                  :string
#  medication_changes        :text
#  specialty                 :string
#  staff_accompanied_by      :text
#  staff_observations        :text
#  staff_questions           :text
#  staff_reason              :text
#  status                    :integer          default("scheduled"), not null
#  created_at                :datetime         not null
#  updated_at                :datetime         not null
#  client_id                 :uuid             not null
#  doctor_id                 :uuid
#  incident_report_id        :uuid
#
# Indexes
#
#  index_client_appointments_on_client_id                     (client_id)
#  index_client_appointments_on_client_id_and_appointment_at  (client_id,appointment_at)
#  index_client_appointments_on_doctor_id                     (doctor_id)
#  index_client_appointments_on_incident_report_id            (incident_report_id)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (doctor_id => doctors.id) ON DELETE => nullify
#  fk_rails_...  (incident_report_id => incident_reports.id) ON DELETE => nullify
#
class Client::Appointment < ApplicationRecord
  self.table_name = "client_appointments"

  ENCRYPTED_TEXT_FIELDS = %i[
    staff_reason
    staff_questions
    staff_observations
    staff_accompanied_by
    clinician_findings
    clinician_recommendations
    medication_changes
    follow_up_instructions
  ].freeze

  ENCRYPTED_TEXT_FIELDS.each { |field| encrypts field }

  enum :status, {
    scheduled: 0,
    completed: 1,
    cancelled: 2,
    no_show: 3,
  }

  belongs_to :client, inverse_of: :appointments
  belongs_to :doctor, optional: true
  belongs_to :incident_report, optional: true

  validates :appointment_at, presence: true

  scope :ordered, -> { order(appointment_at: :desc, created_at: :desc) }
  scope :includes_associated, -> { includes(:client, :doctor, :incident_report) }
end
