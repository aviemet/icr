# == Schema Information
#
# Table name: incident_reports
#
#  id                 :uuid             not null, primary key
#  agency_notified_at :datetime
#  description        :text
#  location           :text
#  occurred_at        :datetime
#  reported_at        :datetime
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#  category_id        :uuid             not null
#  client_id          :uuid             not null
#  doctor_id          :uuid
#  reported_by_id     :uuid             not null
#  reported_to_id     :uuid             not null
#
# Indexes
#
#  index_incident_reports_on_category_id     (category_id)
#  index_incident_reports_on_client_id       (client_id)
#  index_incident_reports_on_doctor_id       (doctor_id)
#  index_incident_reports_on_reported_by_id  (reported_by_id)
#  index_incident_reports_on_reported_to_id  (reported_to_id)
#
# Foreign Keys
#
#  fk_rails_...  (category_id => categories.id)
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (doctor_id => doctors.id)
#  fk_rails_...  (reported_by_id => people.id)
#  fk_rails_...  (reported_to_id => people.id)
#
class IncidentReport < ApplicationRecord
  include Categorizable

  encrypts :description
  encrypts :location

  include PgSearchable
  pg_search_config(against: [:occurred_at, :reported_at, :agency_notified_at])

  resourcify

  belongs_to :client
  belongs_to :doctor, optional: true
  belongs_to :reported_by, class_name: "Employee", primary_key: :person_id
  belongs_to :reported_to, class_name: "Employee", primary_key: :person_id

  has_many :hospital_visits, class_name: "Client::HospitalVisit", dependent: :nullify, inverse_of: :incident_report

  scope :includes_associated, -> { includes([:reported_by, :client, :reported_to, :doctor, :hospital_visits]) }
end
