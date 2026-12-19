class CreateClientHealthPassports < ActiveRecord::Migration[8.1]
  def change
    rename_table :client_life_details, :client_health_passports

    change_table :client_health_passports, bulk: true do |t|
      t.text :distress_signs
      t.date :reviewed_on
    end

    create_table :client_health_passport_adls, id: :uuid do |t|
      t.references :health_passport, null: false, type: :uuid,
        foreign_key: { to_table: :client_health_passports, on_delete: :cascade }
      t.string :activity, null: false
      t.string :assistance_level
      t.text :equipment
      t.text :notes

      t.timestamps
    end
    add_index :client_health_passport_adls, [:health_passport_id, :activity], unique: true,
      name: "index_client_health_passport_adls_on_passport_and_activity"

    create_table :matching_tags, id: :uuid do |t|
      t.string :name, null: false
      t.string :slug, null: false
      t.text :description
      t.boolean :active, null: false, default: true
      t.integer :position, null: false, default: 0

      t.timestamps
    end
    add_index :matching_tags, :name, unique: true
    add_index :matching_tags, :slug, unique: true
    add_index :matching_tags, :active

    create_table :client_matching_taggings, id: :uuid do |t|
      t.references :client, null: false, type: :uuid, foreign_key: { on_delete: :cascade }
      t.references :matching_tag, null: false, type: :uuid, foreign_key: true

      t.timestamps
    end
    add_index :client_matching_taggings, [:client_id, :matching_tag_id], unique: true

    create_table :employee_matching_taggings, id: :uuid do |t|
      t.references :employee, null: false, type: :uuid, foreign_key: { on_delete: :cascade }
      t.references :matching_tag, null: false, type: :uuid, foreign_key: true

      t.timestamps
    end
    add_index :employee_matching_taggings, [:employee_id, :matching_tag_id], unique: true
  end
end
