class Client::ServiceLogSerializer < ApplicationSerializer
  object_as :service_log, model: "Client::ServiceLog"

  attributes(
    :client_id,
    :log_type,
    :occurred_on,
    :title,
    :status,
    :follow_up_on,
    :summary,
    :action_items,
  )
end
