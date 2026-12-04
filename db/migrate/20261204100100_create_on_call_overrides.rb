class CreateOnCallOverrides < ActiveRecord::Migration[8.1]
  def change
    create_table :on_call_overrides, id: :uuid do |t|
      t.references :employee, null: false, foreign_key: true, type: :uuid
      t.datetime :starts_at, null: false
      t.datetime :ends_at, null: false
      t.text :reason
      t.timestamps
    end
  end
end
