class CreateNotificationRules < ActiveRecord::Migration[8.1]
  def change
    create_table :notification_rules, id: :uuid do |t|
      t.string :key, null: false
      t.boolean :enabled, null: false, default: true
      t.timestamps
    end
    add_index :notification_rules, :key, unique: true

    create_table :notification_rule_recipients, id: :uuid do |t|
      t.references :notification_rule, null: false, foreign_key: { on_delete: :cascade }, type: :uuid
      t.string :relationship
      t.references :job_title, foreign_key: { on_delete: :cascade }, type: :uuid
      t.string :channels, array: true, null: false, default: []
      t.timestamps
    end
    add_check_constraint :notification_rule_recipients,
      "(relationship IS NULL) <> (job_title_id IS NULL)",
      name: "notification_rule_recipients_one_target"
    add_index :notification_rule_recipients, [:notification_rule_id, :relationship],
      unique: true,
      where: "relationship IS NOT NULL",
      name: "index_notification_rule_recipients_on_relationship"
    add_index :notification_rule_recipients, [:notification_rule_id, :job_title_id],
      unique: true,
      where: "job_title_id IS NOT NULL",
      name: "index_notification_rule_recipients_on_job_title"

    create_table :notification_preferences, id: :uuid do |t|
      t.references :user, null: false, foreign_key: { on_delete: :cascade }, type: :uuid
      t.string :rule_key, null: false
      t.string :muted_channels, array: true, null: false, default: []
      t.timestamps
    end
    add_index :notification_preferences, [:user_id, :rule_key], unique: true
  end
end
