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
class Mar::DoseSerializer < ApplicationSerializer
  object_as :dose, model: "Mar::Dose"

  attributes(
    :prescription_id,
    :schedule_id,
    :client_id,
    :due_at,
    :window_starts_at,
    :window_ends_at,
    :status,
    :escalation_level,
    :resolved_at,
    :reviewed_at,
    :review_notes,
    :incident_report_id,
    :hospital_visit_id,
  )
end
