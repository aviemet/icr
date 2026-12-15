class Compliance::FormTemplates::IndexSerializer < ApplicationSerializer
  object_as :form_template, model: "Compliance::FormTemplate"

  include Persisted

  attributes(
    :name,
    :slug,
    :cadence,
    :subject_type,
    :active,
  )
end
