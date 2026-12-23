# == Schema Information
#
# Table name: client_isps
#
#  id                        :uuid             not null, primary key
#  ends_on                   :date
#  next_review_on            :date
#  notes                     :text
#  person_centered_summary   :text
#  review_cadence            :integer          default("quarterly"), not null
#  starts_on                 :date
#  status                    :integer          default("draft"), not null
#  strengths_and_preferences :text
#  title                     :string           not null
#  created_at                :datetime         not null
#  updated_at                :datetime         not null
#  client_id                 :uuid             not null
#  isp_template_id           :uuid
#
# Indexes
#
#  index_client_isps_on_client_id             (client_id)
#  index_client_isps_on_client_id_and_status  (client_id,status)
#  index_client_isps_on_isp_template_id       (isp_template_id)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (isp_template_id => isp_templates.id) ON DELETE => nullify
#
class Client::IspSerializer < ApplicationSerializer
  object_as :isp, model: "Client::Isp"

  attributes(
    :client_id,
    :isp_template_id,
    :title,
    :status,
    :starts_on,
    :ends_on,
    :review_cadence,
    :next_review_on,
    :person_centered_summary,
    :strengths_and_preferences,
    :notes,
  )
end
