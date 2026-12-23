# == Schema Information
#
# Table name: incident_reports
#
#  id                 :uuid             not null, primary key
#  agency_notified_at :datetime
#  description        :text
#  finalized_at       :datetime
#  fir_details        :text
#  incident_types     :string           default([]), not null, is an Array
#  location           :text
#  occurred_at        :datetime
#  report_type        :string           default("sir"), not null
#  reported_at        :datetime
#  sir_answers        :text
#  sir_form_code      :string
#  sir_form_revision  :string
#  sir_form_snapshot  :text
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#  category_id        :uuid             not null
#  client_id          :uuid             not null
#  doctor_id          :uuid
#  regional_center_id :uuid
#  reported_by_id     :uuid             not null
#  reported_to_id     :uuid             not null
#
# Indexes
#
#  index_incident_reports_on_category_id         (category_id)
#  index_incident_reports_on_client_id           (client_id)
#  index_incident_reports_on_doctor_id           (doctor_id)
#  index_incident_reports_on_regional_center_id  (regional_center_id)
#  index_incident_reports_on_report_type         (report_type)
#  index_incident_reports_on_reported_by_id      (reported_by_id)
#  index_incident_reports_on_reported_to_id      (reported_to_id)
#
# Foreign Keys
#
#  fk_rails_...  (category_id => categories.id)
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (doctor_id => doctors.id)
#  fk_rails_...  (regional_center_id => regional_centers.id)
#  fk_rails_...  (reported_by_id => people.id)
#  fk_rails_...  (reported_to_id => people.id)
#
class IncidentReportSerializer < ApplicationSerializer
  object_as :incident_report

  attributes(
    :report_type,
    :occurred_at,
    :reported_at,
    :agency_notified_at,
    :finalized_at,
    :location,
    :description,
    :client_id,
    :doctor_id,
    :reported_to_id,
    :reported_by_id,
    :category_id,
    :regional_center_id,
    :incident_types,
  )

  IncidentReport::FIR_FIELDS.each do |key, kind|
    typescript_type = kind == "boolean" ? "boolean" : "string"
    type typescript_type, optional: kind != "boolean"
    define_method(key) { @object.public_send(key) }
  end

  IncidentReports::SirForm.current.answer_fields.each do |field|
    key = field.fetch("key")
    kind = field.fetch("kind")
    typescript_type = case kind
                      when "boolean" then "boolean"
                      when "date" then "Date"
                      else "string"
                      end

    type typescript_type, optional: kind != "boolean"
    define_method(key) { @object.public_send(key) }
  end

  type "string", optional: true
  delegate :sir_form_code, to: :@object

  type "string", optional: true
  delegate :sir_form_revision, to: :@object
end
