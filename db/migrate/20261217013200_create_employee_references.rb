# frozen_string_literal: true

class CreateEmployeeReferences < ActiveRecord::Migration[8.1]
  def change
    create_table :employee_references, id: :uuid do |t|
      t.references :employee, type: :uuid, null: false, foreign_key: { to_table: :employees }
      t.references :person, type: :uuid, null: false, foreign_key: { to_table: :people }
      t.string :relationship
      t.text :notes
      t.integer :priority, null: false, default: 1
      t.timestamps
    end
  end
end
