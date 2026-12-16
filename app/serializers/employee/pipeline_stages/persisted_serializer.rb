class Employee::PipelineStages::PersistedSerializer < Employee::PipelineStageSerializer
  include Persisted
end
