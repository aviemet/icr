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
