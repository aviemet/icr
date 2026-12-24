# frozen_string_literal: true

module Notifications
  class Catalog
    CHANNELS = %w[bell email sms].freeze
    USER_MUTABLE_CHANNELS = %w[email sms].freeze
    RELATIONSHIPS = %w[attendant_on_shift client_facilitator on_call acting_employee timesheet_approvers admins].freeze
    GROUPS = %w[medication scheduling on_call payroll].freeze

    CLIENT_RELATIONSHIPS = %w[attendant_on_shift client_facilitator on_call admins].freeze

    Entry = Data.define(:key, :group, :relationships, :default_recipients, :locked_bell)

    ENTRIES = [
      Entry.new(
        key: "mar_due",
        group: "medication",
        relationships: CLIENT_RELATIONSHIPS,
        default_recipients: [{ relationship: "attendant_on_shift", channels: %w[bell] }],
        locked_bell: false,
      ),
      Entry.new(
        key: "mar_overdue_attendant",
        group: "medication",
        relationships: CLIENT_RELATIONSHIPS,
        default_recipients: [{ relationship: "attendant_on_shift", channels: %w[bell email] }],
        locked_bell: false,
      ),
      Entry.new(
        key: "mar_missed",
        group: "medication",
        relationships: CLIENT_RELATIONSHIPS,
        default_recipients: [{ relationship: "client_facilitator", channels: %w[bell email] }],
        locked_bell: true,
      ),
      Entry.new(
        key: "mar_overdue_escalation",
        group: "medication",
        relationships: CLIENT_RELATIONSHIPS,
        default_recipients: [
          { relationship: "on_call", channels: %w[bell email] },
          { job_title_slug: "director", channels: %w[bell email] },
        ],
        locked_bell: true,
      ),
      Entry.new(
        key: "mar_discrepancy",
        group: "medication",
        relationships: CLIENT_RELATIONSHIPS,
        default_recipients: [
          { relationship: "client_facilitator", channels: %w[bell email] },
          { job_title_slug: "director", channels: %w[bell email] },
        ],
        locked_bell: true,
      ),
      Entry.new(
        key: "mar_prn_follow_up",
        group: "medication",
        relationships: ["acting_employee", *CLIENT_RELATIONSHIPS],
        default_recipients: [{ relationship: "acting_employee", channels: %w[bell] }],
        locked_bell: false,
      ),
      Entry.new(
        key: "mar_low_supply",
        group: "medication",
        relationships: CLIENT_RELATIONSHIPS,
        default_recipients: [{ relationship: "client_facilitator", channels: %w[bell email] }],
        locked_bell: false,
      ),
      Entry.new(
        key: "scheduling_alert",
        group: "scheduling",
        relationships: %w[acting_employee client_facilitator on_call admins],
        default_recipients: [{ job_title_slug: "director", channels: %w[email] }],
        locked_bell: false,
      ),
      Entry.new(
        key: "on_call_log_entry",
        group: "on_call",
        relationships: %w[client_facilitator on_call admins],
        default_recipients: [{ relationship: "client_facilitator", channels: %w[bell email] }],
        locked_bell: false,
      ),
      Entry.new(
        key: "payroll_approval_reminder",
        group: "payroll",
        relationships: %w[timesheet_approvers admins],
        default_recipients: [
          { relationship: "timesheet_approvers", channels: %w[email] },
          { relationship: "admins", channels: %w[email] },
        ],
        locked_bell: false,
      ),
    ].index_by(&:key).freeze

    def self.rule_keys
      ENTRIES.keys
    end

    def self.entries
      ENTRIES.values
    end

    def self.fetch(key)
      ENTRIES.fetch(key.to_s)
    end

    def self.visible_keys(user)
      medication_enabled = Flipper.enabled?(:medication_administration, user)
      entries.filter_map { |entry| entry.key if medication_enabled || entry.group != "medication" }
    end
  end
end
