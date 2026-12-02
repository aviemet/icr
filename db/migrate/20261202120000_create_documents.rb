class CreateDocuments < ActiveRecord::Migration[8.1]
  def change
    create_table :documents, id: :uuid do |t|
      t.references :documentable, polymorphic: true, null: false, type: :uuid, index: { name: "index_documents_on_documentable" }
      t.references :category, null: false, foreign_key: true, type: :uuid
      t.string :title, null: false
      t.timestamps
    end

    create_table :document_versions, id: :uuid do |t|
      t.references :document, null: false, foreign_key: true, type: :uuid
      t.integer :version_number, null: false
      t.references :uploaded_by, foreign_key: { to_table: :users }, type: :uuid
      t.timestamps
    end

    add_index :document_versions, [:document_id, :version_number], unique: true
  end
end
