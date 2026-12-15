class Compliance::FormSubmissions::IndexSerializer < ApplicationSerializer
  object_as :form_submission, model: "Compliance::FormSubmission"

  include Persisted

  attributes(
    :form_template_id,
    :household_id,
    :client_id,
    :due_on,
    :status,
    :submitted_at,
    :closed_at,
  )

  belongs_to :form_template, serializer: Compliance::FormTemplates::OptionsSerializer

  type "string", optional: false
  delegate :subject_label, to: :@object

  type :boolean, optional: false
  def overdue # rubocop:disable Naming/PredicateMethod
    @object.overdue?
  end

  type :number, optional: false
  def open_corrective_actions_count
    @object.corrective_actions.count(&:open?)
  end
end
