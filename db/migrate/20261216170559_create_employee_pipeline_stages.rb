class CreateEmployeePipelineStages < ActiveRecord::Migration[8.1]
  def change
    create_table :employee_pipeline_stages, id: :uuid do |t|
      t.string :name, null: false
      t.string :slug, null: false
      t.integer :position, null: false, default: 0
      t.boolean :active, null: false, default: true
      t.boolean :system, null: false, default: false

      t.timestamps
    end

    add_index :employee_pipeline_stages, :name, unique: true
    add_index :employee_pipeline_stages, :slug, unique: true
    add_index :employee_pipeline_stages, :position
    add_index :employee_pipeline_stages, :active
  end
end
