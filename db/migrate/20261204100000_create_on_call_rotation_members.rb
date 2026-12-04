class CreateOnCallRotationMembers < ActiveRecord::Migration[8.1]
  def change
    create_table :on_call_rotation_members, id: :uuid do |t|
      t.references :employee, null: false, foreign_key: { on_delete: :cascade }, type: :uuid, index: { unique: true }
      t.integer :position, null: false
      t.timestamps
    end
  end
end
