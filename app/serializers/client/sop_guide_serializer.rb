class Client::SopGuideSerializer < ApplicationSerializer
  object_as :sop_guide, model: "Client::SopGuide"

  attributes(
    :client_id,
    :reviewed_on,
    :routines,
    :transfers,
    :devices,
    :emergency_packs,
    :additional_notes,
  )
end
