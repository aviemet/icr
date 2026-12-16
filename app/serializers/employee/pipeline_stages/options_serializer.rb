class Employee::PipelineStages::OptionsSerializer < ApplicationSerializer
  object_as :pipeline_stage, model: "Employee::PipelineStage"

  include Persisted

  attributes(
    :id,
    :name,
  )
end
