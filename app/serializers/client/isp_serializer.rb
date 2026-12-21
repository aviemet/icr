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
