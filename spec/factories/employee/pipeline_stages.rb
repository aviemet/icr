# == Schema Information
#
# Table name: employee_pipeline_stages
#
#  id         :uuid             not null, primary key
#  active     :boolean          default(TRUE), not null
#  name       :string           not null
#  position   :integer          default(0), not null
#  slug       :string           not null
#  system     :boolean          default(FALSE), not null
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
# Indexes
#
#  index_employee_pipeline_stages_on_active    (active)
#  index_employee_pipeline_stages_on_name      (name) UNIQUE
#  index_employee_pipeline_stages_on_position  (position)
#  index_employee_pipeline_stages_on_slug      (slug) UNIQUE
#
FactoryBot.define do
  factory :employee_pipeline_stage, class: "Employee::PipelineStage" do
    sequence(:name) { |index| "Stage #{index}" }
    sequence(:position) { |index| index }
    active { true }
    system { false }
  end
end
