defaults = [
  "Lead",
  "Interview",
  "Reference check",
  "Conditional offer",
  "Background",
  "Meet and greet",
  "Onboarding",
]

defaults.each_with_index do |name, index|
  stage = Employee::PipelineStage.find_or_initialize_by(name: name)
  stage.assign_attributes(
    position: index,
    active: true,
    system: false,
  )
  stage.save!
end

Rails.logger.info "[seeds] pipeline stages"
