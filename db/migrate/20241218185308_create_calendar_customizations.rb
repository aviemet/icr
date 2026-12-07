class CreateCalendarCustomizations < ActiveRecord::Migration[8.0]
  def change
    create_table :calendar_customizations, id: :uuid do |t|
      t.references :customizer, polymorphic: true, null: false, type: :uuid
      t.jsonb :color_mappings, null: false, default: {}
      t.boolean :custom_attendant_colors, null: false, default: false

      t.timestamps

      t.index :color_mappings, using: :gin
    end
  end
end
