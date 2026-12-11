# == Schema Information
#
# Table name: client_emergency_plan_responses
#
#  id                :uuid             not null, primary key
#  description       :text
#  kind              :integer          default("fire"), not null
#  label             :string
#  position          :integer          default(0), not null
#  created_at        :datetime         not null
#  updated_at        :datetime         not null
#  emergency_plan_id :uuid             not null
#
# Indexes
#
#  index_client_emergency_plan_responses_on_emergency_plan_id  (emergency_plan_id)
#  index_eap_responses_named_kind                              (emergency_plan_id,kind) UNIQUE WHERE (kind <> 3)
#
# Foreign Keys
#
#  fk_rails_...  (emergency_plan_id => client_emergency_plans.id)
#
class Client::EmergencyPlanResponseSerializer < ApplicationSerializer
  object_as :emergency_plan_response, model: "Client::EmergencyPlanResponse"

  attributes(
    :emergency_plan_id,
    :kind,
    :label,
    :description,
    :position,
  )
end
