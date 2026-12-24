class CreateNotificationRules < ActiveRecord::Migration[8.1]
  DEFAULT_RULES = [
    { key: "mar_due", setting: "notifications_mar_due",
      recipients: [{ relationship: "attendant_on_shift", channels: %w[bell] }], },
    { key: "mar_overdue_attendant", setting: "notifications_mar_overdue",
      recipients: [{ relationship: "attendant_on_shift", channels: %w[bell email] }], },
    { key: "mar_missed", setting: "notifications_mar_missed",
      recipients: [{ relationship: "client_facilitator", channels: %w[bell email] }], },
    { key: "mar_overdue_escalation", setting: "notifications_mar_overdue",
      recipients: [
        { relationship: "on_call", channels: %w[bell email] },
        { job_title_slug: "director", channels: %w[bell email] },
      ], },
    { key: "mar_discrepancy", setting: "notifications_mar_discrepancy",
      recipients: [
        { relationship: "client_facilitator", channels: %w[bell email] },
        { job_title_slug: "director", channels: %w[bell email] },
      ], },
    { key: "mar_prn_follow_up", setting: "notifications_mar_prn_follow_up",
      recipients: [{ relationship: "acting_employee", channels: %w[bell] }], },
    { key: "mar_low_supply", setting: "notifications_mar_low_supply",
      recipients: [{ relationship: "client_facilitator", channels: %w[bell email] }], },
    { key: "scheduling_alert", setting: "notifications_schedule_alerts",
      recipients: [{ job_title_slug: "director", channels: %w[email] }], },
    { key: "on_call_log_entry", setting: nil,
      recipients: [{ relationship: "client_facilitator", channels: %w[bell email] }], },
    { key: "payroll_approval_reminder", setting: "notifications_payroll_approval_reminders",
      recipients: [
        { relationship: "timesheet_approvers", channels: %w[email] },
        { relationship: "admins", channels: %w[email] },
      ], },
  ].freeze

  def up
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

    seed_rules
    execute "DELETE FROM settings WHERE var IN (#{setting_vars.map { |var| connection.quote(var) }.join(', ')})"
  end

  def down
    DEFAULT_RULES.each do |rule|
      next if rule[:setting].nil?

      enabled = select_value("SELECT enabled FROM notification_rules WHERE key = #{connection.quote(rule[:key])}")
      next if enabled.nil? || ActiveModel::Type::Boolean.new.cast(enabled)

      execute <<~SQL.squish
        INSERT INTO settings (var, value, created_at, updated_at)
        VALUES (#{connection.quote(rule[:setting])}, #{connection.quote(false.to_yaml)}, NOW(), NOW())
        ON CONFLICT (var) DO UPDATE SET value = EXCLUDED.value
      SQL
    end

    drop_table :notification_preferences
    drop_table :notification_rule_recipients
    drop_table :notification_rules
  end

  private

  def setting_vars
    DEFAULT_RULES.filter_map { |rule| rule[:setting] }.uniq
  end

  def setting_enabled?(var)
    return true if var.nil?

    value = select_value("SELECT value FROM settings WHERE var = #{connection.quote(var)}")
    return true if value.nil?

    YAML.safe_load(value) != false
  end

  def seed_rules
    DEFAULT_RULES.each do |rule|
      rule_id = select_value(<<~SQL.squish)
        INSERT INTO notification_rules (id, key, enabled, created_at, updated_at)
        VALUES (gen_random_uuid(), #{connection.quote(rule[:key])}, #{setting_enabled?(rule[:setting])}, NOW(), NOW())
        RETURNING id
      SQL

      rule[:recipients].each { |recipient| seed_recipient(rule_id, recipient) }
    end
  end

  def seed_recipient(rule_id, recipient)
    channels = pg_array(recipient[:channels])

    if recipient[:relationship]
      execute <<~SQL.squish
        INSERT INTO notification_rule_recipients (id, notification_rule_id, relationship, channels, created_at, updated_at)
        VALUES (gen_random_uuid(), #{connection.quote(rule_id)}, #{connection.quote(recipient[:relationship])}, #{channels}, NOW(), NOW())
      SQL
    else
      execute <<~SQL.squish
        INSERT INTO notification_rule_recipients (id, notification_rule_id, job_title_id, channels, created_at, updated_at)
        SELECT gen_random_uuid(), #{connection.quote(rule_id)}, id, #{channels}, NOW(), NOW()
        FROM job_titles
        WHERE slug = #{connection.quote(recipient[:job_title_slug])}
      SQL
    end
  end

  def pg_array(values)
    "ARRAY[#{values.map { |value| connection.quote(value) }.join(', ')}]::varchar[]"
  end
end
