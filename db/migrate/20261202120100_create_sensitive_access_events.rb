class CreateSensitiveAccessEvents < ActiveRecord::Migration[8.1]
  def change
    create_table :sensitive_access_events, id: :uuid do |t|
      t.references :user, null: false, foreign_key: true, type: :uuid
      t.string :action, null: false
      t.string :record_type, null: false
      t.uuid :record_id, null: false
      t.string :ip
      t.string :user_agent
      t.jsonb :metadata, null: false, default: {}
      t.timestamps
    end

    add_index :sensitive_access_events, [:user_id, :created_at]
    add_index :sensitive_access_events, :action
    add_index :sensitive_access_events, [:record_type, :record_id]
  end
end
