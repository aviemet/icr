class Compliance::FormTemplates::OptionsSerializer < ApplicationSerializer
  object_as :form_template, model: "Compliance::FormTemplate"

  include Persisted

  attributes(
    :name,
    :slug,
  )
end
