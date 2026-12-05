class CreateShiftTemplates < ActiveRecord::Migration[8.0]
  def change
    create_table :shift_templates, id: :uuid do |t|
      t.string :name

      t.belongs_to :client, null: false, foreign_key: true, type: :uuid

      t.timestamps
    end
  end
end
