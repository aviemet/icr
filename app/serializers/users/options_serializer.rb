class Users::OptionsSerializer < ApplicationSerializer
  object_as :user, model: "User"

  include Persisted

  attributes(
    :slug,
    :email,
  )
end
