class CreateCompanies < ActiveRecord::Migration[8.1]
  def change
    create_table :companies, id: :uuid do |t|
      t.string :name, null: false
      t.belongs_to :regional_center, type: :uuid, null: true, foreign_key: true
      t.string :vendor_number
      t.string :vendor_type
      t.boolean :vendor_licensed, default: false, null: false
      t.string :sir_template_override_code
      t.string :sir_template_override_revision

      t.timestamps
    end
  end
end
