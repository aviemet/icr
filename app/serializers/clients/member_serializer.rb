class Clients::MemberSerializer < ApplicationSerializer
  object_as :client, model: "Client"

  include Persisted
  include PersonFields

  attributes(
    :slug,
  )
end
