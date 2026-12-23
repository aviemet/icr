# == Schema Information
#
# Table name: client_isp_objectives
#
#  id             :uuid             not null, primary key
#  category       :string
#  description    :text
#  position       :integer          default(0), not null
#  progress_notes :text
#  status         :integer          default("not_started"), not null
#  target_date    :date
#  title          :string           not null
#  created_at     :datetime         not null
#  updated_at     :datetime         not null
#  client_isp_id  :uuid             not null
#
# Indexes
#
#  index_client_isp_objectives_on_client_isp_id  (client_isp_id)
#
# Foreign Keys
#
#  fk_rails_...  (client_isp_id => client_isps.id)
#
class Client::IspObjectiveSerializer < ApplicationSerializer
  object_as :isp_objective, model: "Client::IspObjective"

  attributes(
    :client_isp_id,
    :title,
    :category,
    :status,
    :target_date,
    :position,
    :description,
    :progress_notes,
  )
end
