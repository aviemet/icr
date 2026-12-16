class AddPipelineStageAndOwnerToEmployees < ActiveRecord::Migration[8.1]
  def change
    change_table :employees, bulk: true do |t|
      t.references :pipeline_stage, type: :uuid, null: true, foreign_key: { to_table: :employee_pipeline_stages }
      t.references :pipeline_owner, type: :uuid, null: true, foreign_key: { to_table: :employees }
    end
  end
end
