class CreateCategories < ActiveRecord::Migration[8.0]
  def change
    create_table :categories, id: :uuid do |t|
      t.string :name, null: false
      t.text :description
      t.string :categorizable_type, null: false
      t.boolean :system, null: false, default: false
      t.boolean :counts_toward_coverage, null: false, default: false
      t.boolean :active, null: false, default: true

      t.index :active
      t.index [:name, :categorizable_type], unique: true

      t.string :slug, null: false, index: { unique: true }

      t.belongs_to :parent, type: :uuid, foreign_key: { to_table: :categories }

      t.timestamps
    end
  end
end
