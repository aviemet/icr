class Employee::PipelineStages::IndexSerializer < Employee::PipelineStageSerializer
  include Persisted

  attribute :in_use, type: :boolean do
    @object.in_use?
  end
end
