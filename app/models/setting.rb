# == Schema Information
#
# Table name: settings
#
#  id         :bigint           not null, primary key
#  value      :text
#  var        :string           not null
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
# Indexes
#
#  index_settings_on_var  (var) UNIQUE
#

WEEKDAYS = %w(monday tuesday wednesday thursday friday saturday sunday).freeze

class Setting < RailsSettings::Base
  include Renderable

  cache_prefix { "v1" }

  # Override RequestCache-dependent methods in test environment to avoid CurrentAttributes
  # initialization issues when classes reload (e.g., with rspec-watcher). Since we use
  # :null_store in tests, request-level caching isn't needed anyway, so we bypass
  # RequestCache entirely and fetch directly from cache_storage (which queries the DB).
  if Rails.env.test?
    def self._all_settings
      cache_storage.fetch(cache_key, expires_in: 1.week) do
        vars = unscoped.select("var, value")
        result = {}
        vars.each { |record| result[record.var] = record.value }
        result.with_indifferent_access
      end
    end

    def self.clear_cache
      cache_storage.delete(cache_key)
    end

    delegate :clear_cache, to: :class
  end

  PAY_PERIOD_TYPES = {
    weekly: "weekly",
    bi_weekly: "bi_weekly",
    semi_monthly: "semi_monthly",
    monthly: "monthly",
  }.freeze

  PAYROLL_DUE_DATE_RULE_TYPES = {
    days_after_period_end: "days_after_period_end",
    day_of_week_after_period_end: "day_of_week_after_period_end",
    day_of_month: "day_of_month",
  }.freeze

  DEFAULT_SETTINGS = {
    company_name: "SLS Agency",
    default_language: "en",
    default_currency: "USD",
    default_timezone: "America/Los_Angeles",
    primary_color: "#228be6",
    open_shift_border_left_color: "#12b886",
    open_shift_bar_left_color: "",
    open_shift_bar_right_color: "",
    non_shift_event_border_left_color: "#fd7e14",
    non_shift_event_bar_left_color: "",
    non_shift_event_bar_right_color: "",
    shift_title_format: "[b]{start:h:mma} - {end:h:mma}[/b]: {full_name}",
    sir_title_format: "SIR - {client_name} - {incident_date:MMMM D, YYYY} - {regional_center}",
    overtime_weekly_hours: 40,
    overtime_daily_hours: 8,
    overtime_daily_double_time_hours: 12,
    overtime_seventh_day_double_time_hours: 8,
    overtime_workweek_start: "monday",
    overtime_personal_attendant_daily_hours: 9,
    overtime_personal_attendant_weekly_hours: 45,
    payroll_period_type: PAY_PERIOD_TYPES[:semi_monthly],
    payroll_period_day: "monday",
    payroll_period_date: "1",
    payroll_period_date_2: "15",
    payroll_due_date_rule_type: PAYROLL_DUE_DATE_RULE_TYPES[:days_after_period_end],
    payroll_due_date_days: 5,
    payroll_due_date_day_of_week: "tuesday",
    payroll_due_date_day_of_month: "5",
    calendar_layout_style: "split",
    calendar_split_events_show_original_times: false,
    first_day_of_week: 0,
    show_open_shifts: true,
    schedule_gap_alerts_enabled: false,
    schedule_gap_alert_minutes: 120,
    schedule_overtime_alerts_enabled: false,
    notifications_payroll_approval_reminders: true,
    notifications_schedule_alerts: true,
    ihss_co_employer: true,
    ihss_assignment_mode: "shift",
    ihss_overnight_service_type_slugs: [],
    two_factor_required: false,
    two_factor_grace_days: 7,
    on_call_enabled: false,
    on_call_label: "On-Call Emergency Contact",
    on_call_duration_days: 7,
    on_call_handoff_time: "00:00",
    on_call_phone_mode: "shared",
    on_call_auto_add_members: true,
    mar_window_before_minutes: 60,
    mar_window_after_minutes: 60,
    mar_missed_after_minutes: 60,
    mar_escalate_on_call_minutes: 60,
    mar_late_entry_limit_hours: 24,
    mar_require_active_shift: true,
    mar_witness_controlled_administration: false,
    mar_prn_follow_up_minutes: 60,
    mar_refill_threshold_days: 7,
    mar_void_grace_minutes: 15,
    mar_reauthentication_minutes: 15,
    notifications_mar_due: true,
    notifications_mar_overdue: true,
    notifications_mar_missed: true,
    notifications_mar_discrepancy: true,
    notifications_mar_prn_follow_up: true,
    notifications_mar_low_supply: true,
    service_note_attestation_required: false,
    evv_geofence_radius_meters: 200,
    evv_early_clock_in_minutes: 15,
    evv_variance_threshold_minutes: 10,
    evv_revision_reasons: [
      "Forgot to clock in",
      "Forgot to clock out",
      "GPS unavailable or inaccurate",
      "Client requested schedule change",
      "Emergency or incident",
      "Device or connectivity issue",
    ],
  }.freeze

  IHSS_ASSIGNMENT_MODES = {
    shift: "shift",
    period: "period",
  }.freeze

  ON_CALL_PHONE_MODES = {
    shared: "shared",
    employee: "employee",
  }.freeze

  field :company_name, type: :string, default: DEFAULT_SETTINGS[:company_name], validates: { presence: true }

  field :default_language, type: :string, default: DEFAULT_SETTINGS[:default_language], validates: { presence: true }
  field :default_currency, type: :string, default: DEFAULT_SETTINGS[:default_currency], validates: {
    presence: true,
  }
  field :default_timezone, type: :string, default: DEFAULT_SETTINGS[:default_timezone], validates: {
    presence: true
  }

  field :primary_color, type: :string, default: DEFAULT_SETTINGS[:primary_color], validates: {
    presence: true,
    format: {
      with: /\A#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\z/,
      message: "must be a hex color",
    },
  }

  OPTIONAL_HEX_COLOR_VALIDATION = {
    allow_blank: true,
    format: {
      with: /\A#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\z/,
      message: "must be a hex color",
    },
  }.freeze

  SPECIAL_EVENT_ADORNMENT_KEYS = %w(open_shift non_shift_event).product(%w(border_left bar_left bar_right)).map { |event, adornment|
    :"#{event}_#{adornment}_color"
  }.freeze

  SPECIAL_EVENT_ADORNMENT_KEYS.each do |key|
    field key, type: :string, default: DEFAULT_SETTINGS[key], validates: OPTIONAL_HEX_COLOR_VALIDATION.dup
  end

  ########################
  # Event Title Template #
  ########################
  ALLOWED_TEMPLATE_VARS = %i(first_name last_name full_name first_initial last_initial).freeze
  field :shift_title_format, type: :string, default: DEFAULT_SETTINGS[:shift_title_format], validates: {
    presence: true,
    format: {
      with: %r(\A[^{}]*(\{(?:#{ALLOWED_TEMPLATE_VARS.join('|')}|(?:start|end):[YMDHhmsAa\-/ :]+)\}[^{}]*)*\z),
      message: "must contain valid variables and date formats"
    }
  }

  ALLOWED_SIR_TEMPLATE_VARS = %i(client_name first_name last_name first_initial last_initial client_uci regional_center).freeze
  SIR_DATE_TEMPLATE_TOKEN = "(?:incident_date|incident_time|report_date)(?::[YMDHhmsAa\\-/ :,]+)?".freeze
  field :sir_title_format, type: :string, default: DEFAULT_SETTINGS[:sir_title_format], validates: {
    presence: true,
    format: {
      with: /\A[^{}]*(\{(?:#{ALLOWED_SIR_TEMPLATE_VARS.join('|')}|#{SIR_DATE_TEMPLATE_TOKEN})\}[^{}]*)*\z/,
      message: "must contain valid variables and date formats"
    }
  }

  OVERTIME_DAILY_HOURS_VALIDATION = {
    presence: true,
    numericality: { only_integer: true, greater_than_or_equal_to: 0, less_than_or_equal_to: 24 },
  }.freeze
  OVERTIME_WEEKLY_HOURS_VALIDATION = {
    presence: true,
    numericality: { only_integer: true, greater_than_or_equal_to: 0, less_than_or_equal_to: 168 },
  }.freeze

  field :overtime_weekly_hours, type: :integer, default: DEFAULT_SETTINGS[:overtime_weekly_hours],
    validates: OVERTIME_WEEKLY_HOURS_VALIDATION.dup
  field :overtime_daily_hours, type: :integer, default: DEFAULT_SETTINGS[:overtime_daily_hours],
    validates: OVERTIME_DAILY_HOURS_VALIDATION.dup
  field :overtime_daily_double_time_hours, type: :integer, default: DEFAULT_SETTINGS[:overtime_daily_double_time_hours],
    validates: OVERTIME_DAILY_HOURS_VALIDATION.dup
  field :overtime_seventh_day_double_time_hours, type: :integer,
    default: DEFAULT_SETTINGS[:overtime_seventh_day_double_time_hours],
    validates: OVERTIME_DAILY_HOURS_VALIDATION.dup
  field :overtime_workweek_start, type: :string, default: DEFAULT_SETTINGS[:overtime_workweek_start], validates: {
    presence: true,
    inclusion: { in: WEEKDAYS },
  }
  field :overtime_personal_attendant_daily_hours, type: :integer,
    default: DEFAULT_SETTINGS[:overtime_personal_attendant_daily_hours],
    validates: OVERTIME_DAILY_HOURS_VALIDATION.dup
  field :overtime_personal_attendant_weekly_hours, type: :integer,
    default: DEFAULT_SETTINGS[:overtime_personal_attendant_weekly_hours],
    validates: OVERTIME_WEEKLY_HOURS_VALIDATION.dup

  field :payroll_period_type, type: :string, default: DEFAULT_SETTINGS[:payroll_period_type], validates: {
    presence: true,
    inclusion: { in: PAY_PERIOD_TYPES.values }
  }
  field :payroll_period_day, type: :string, default: "monday", validates: {
    presence: true,
    inclusion: { in: WEEKDAYS }
  }

  field :payroll_period_date, type: :string, default: "1", validates: {
    presence: true,
    inclusion: { in: %w(1 5 15 20 -1) }
  }
  field :payroll_period_date_2, type: :string, default: "15", validates: {
    presence: true,
    inclusion: { in: %w(15 20 -1) }
  }

  field :payroll_due_date_rule_type, type: :string, default: DEFAULT_SETTINGS[:payroll_due_date_rule_type], validates: {
    presence: true,
    inclusion: { in: PAYROLL_DUE_DATE_RULE_TYPES.values }
  }
  field :payroll_due_date_days, type: :integer, default: DEFAULT_SETTINGS[:payroll_due_date_days], validates: {
    presence: true,
    numericality: { only_integer: true, greater_than_or_equal_to: 0, less_than_or_equal_to: 31 }
  }
  field :payroll_due_date_day_of_week, type: :string, default: DEFAULT_SETTINGS[:payroll_due_date_day_of_week], validates: {
    presence: true,
    inclusion: { in: WEEKDAYS }
  }
  field :payroll_due_date_day_of_month, type: :string, default: DEFAULT_SETTINGS[:payroll_due_date_day_of_month], validates: {
    presence: true,
    inclusion: { in: %w(1 5 10 15 20 25 -1) }
  }

  layout_styles = %w(span stack split)
  layout_style_type = layout_styles.map { |s| "\"#{s}\"" }.join("|")
  field :calendar_layout_style, type: layout_style_type, default: "split", validates: {
    presence: true,
    inclusion: { in: layout_styles }
  }
  field :calendar_split_events_show_original_times, type: :boolean, default: false
  field :first_day_of_week, type: :integer, default: DEFAULT_SETTINGS[:first_day_of_week], validates: {
    presence: true,
    inclusion: { in: [0, 1] }
  }
  field :show_open_shifts, type: :boolean, default: DEFAULT_SETTINGS[:show_open_shifts]

  field :schedule_gap_alerts_enabled, type: :boolean, default: DEFAULT_SETTINGS[:schedule_gap_alerts_enabled]
  field :schedule_gap_alert_minutes, type: :integer, default: DEFAULT_SETTINGS[:schedule_gap_alert_minutes], validates: {
    presence: true,
    numericality: { only_integer: true, greater_than_or_equal_to: 0, less_than_or_equal_to: 24 * 60 },
  }
  field :schedule_overtime_alerts_enabled, type: :boolean, default: DEFAULT_SETTINGS[:schedule_overtime_alerts_enabled]

  field :notifications_payroll_approval_reminders, type: :boolean, default: DEFAULT_SETTINGS[:notifications_payroll_approval_reminders]
  field :notifications_schedule_alerts, type: :boolean, default: DEFAULT_SETTINGS[:notifications_schedule_alerts]

  field :ihss_co_employer, type: :boolean, default: DEFAULT_SETTINGS[:ihss_co_employer]
  field :ihss_assignment_mode, type: :string, default: DEFAULT_SETTINGS[:ihss_assignment_mode], validates: {
    presence: true,
    inclusion: { in: IHSS_ASSIGNMENT_MODES.values },
  }
  field :ihss_overnight_service_type_slugs, type: :array, default: DEFAULT_SETTINGS[:ihss_overnight_service_type_slugs]

  field :two_factor_required, type: :boolean, default: DEFAULT_SETTINGS[:two_factor_required]
  field :two_factor_grace_days, type: :integer, default: DEFAULT_SETTINGS[:two_factor_grace_days], validates: {
    presence: true,
    numericality: { only_integer: true, greater_than_or_equal_to: 1, less_than_or_equal_to: 90 },
  }

  field :on_call_enabled, type: :boolean, default: DEFAULT_SETTINGS[:on_call_enabled]
  field :on_call_label, type: :string, default: DEFAULT_SETTINGS[:on_call_label], validates: {
    presence: true,
  }
  field :on_call_job_title_ids, type: :array, default: []
  field :on_call_rotation_starts_on, type: :string
  field :on_call_duration_days, type: :integer, default: DEFAULT_SETTINGS[:on_call_duration_days], validates: {
    presence: true,
    numericality: { only_integer: true, greater_than_or_equal_to: 1, less_than_or_equal_to: 365 },
  }
  field :on_call_handoff_time, type: :string, default: DEFAULT_SETTINGS[:on_call_handoff_time], validates: {
    presence: true,
    format: {
      with: /\A([01]\d|2[0-3]):[0-5]\d\z/,
      message: "must be a 24-hour time as HH:MM",
    },
  }
  field :on_call_phone_mode, type: :string, default: DEFAULT_SETTINGS[:on_call_phone_mode], validates: {
    presence: true,
    inclusion: { in: ON_CALL_PHONE_MODES.values },
  }
  field :on_call_shared_phone, type: :string
  field :on_call_auto_add_members, type: :boolean, default: DEFAULT_SETTINGS[:on_call_auto_add_members]
  field :on_call_requirement_ids, type: :array, default: []
  field :on_call_removed_employee_ids, type: :array, default: []

  MAR_MINUTE_RANGE = { only_integer: true, greater_than_or_equal_to: 0, less_than_or_equal_to: 720 }.freeze

  field :mar_window_before_minutes, type: :integer, default: DEFAULT_SETTINGS[:mar_window_before_minutes], validates: {
    presence: true, numericality: MAR_MINUTE_RANGE,
  }
  field :mar_window_after_minutes, type: :integer, default: DEFAULT_SETTINGS[:mar_window_after_minutes], validates: {
    presence: true, numericality: MAR_MINUTE_RANGE,
  }
  field :mar_missed_after_minutes, type: :integer, default: DEFAULT_SETTINGS[:mar_missed_after_minutes], validates: {
    presence: true, numericality: MAR_MINUTE_RANGE,
  }
  field :mar_escalate_on_call_minutes, type: :integer, default: DEFAULT_SETTINGS[:mar_escalate_on_call_minutes], validates: {
    presence: true, numericality: MAR_MINUTE_RANGE,
  }
  field :mar_late_entry_limit_hours, type: :integer, default: DEFAULT_SETTINGS[:mar_late_entry_limit_hours], validates: {
    presence: true, numericality: { only_integer: true, greater_than_or_equal_to: 1, less_than_or_equal_to: 168 },
  }
  field :mar_require_active_shift, type: :boolean, default: DEFAULT_SETTINGS[:mar_require_active_shift]
  field :mar_witness_controlled_administration, type: :boolean,
    default: DEFAULT_SETTINGS[:mar_witness_controlled_administration]
  field :mar_prn_follow_up_minutes, type: :integer, default: DEFAULT_SETTINGS[:mar_prn_follow_up_minutes], validates: {
    presence: true, numericality: MAR_MINUTE_RANGE,
  }
  field :mar_refill_threshold_days, type: :integer, default: DEFAULT_SETTINGS[:mar_refill_threshold_days], validates: {
    presence: true, numericality: { only_integer: true, greater_than_or_equal_to: 0, less_than_or_equal_to: 90 },
  }
  field :mar_void_grace_minutes, type: :integer, default: DEFAULT_SETTINGS[:mar_void_grace_minutes], validates: {
    presence: true, numericality: { only_integer: true, greater_than_or_equal_to: 0, less_than_or_equal_to: 120 },
  }
  field :mar_reauthentication_minutes, type: :integer, default: DEFAULT_SETTINGS[:mar_reauthentication_minutes], validates: {
    presence: true, numericality: { only_integer: true, greater_than_or_equal_to: 1, less_than_or_equal_to: 120 },
  }
  field :mar_requirement_ids, type: :array, default: []

  field :notifications_mar_due, type: :boolean, default: DEFAULT_SETTINGS[:notifications_mar_due]
  field :notifications_mar_overdue, type: :boolean, default: DEFAULT_SETTINGS[:notifications_mar_overdue]
  field :notifications_mar_missed, type: :boolean, default: DEFAULT_SETTINGS[:notifications_mar_missed]
  field :notifications_mar_discrepancy, type: :boolean, default: DEFAULT_SETTINGS[:notifications_mar_discrepancy]
  field :notifications_mar_prn_follow_up, type: :boolean, default: DEFAULT_SETTINGS[:notifications_mar_prn_follow_up]
  field :notifications_mar_low_supply, type: :boolean, default: DEFAULT_SETTINGS[:notifications_mar_low_supply]

  field :service_note_attestation_required, type: :boolean, default: DEFAULT_SETTINGS[:service_note_attestation_required]

  field :evv_geofence_radius_meters, type: :integer, default: DEFAULT_SETTINGS[:evv_geofence_radius_meters], validates: {
    presence: true,
    numericality: { only_integer: true, greater_than_or_equal_to: 25, less_than_or_equal_to: 5000 },
  }
  field :evv_early_clock_in_minutes, type: :integer, default: DEFAULT_SETTINGS[:evv_early_clock_in_minutes], validates: {
    presence: true,
    numericality: { only_integer: true, greater_than_or_equal_to: 0, less_than_or_equal_to: 120 },
  }
  field :evv_variance_threshold_minutes, type: :integer, default: DEFAULT_SETTINGS[:evv_variance_threshold_minutes],
    validates: {
      presence: true,
      numericality: { only_integer: true, greater_than_or_equal_to: 0, less_than_or_equal_to: 240 },
    }
  field :evv_revision_reasons, type: :array, default: DEFAULT_SETTINGS[:evv_revision_reasons]

  def self.calendar_week_start_day
    first_day_of_week.to_i == 1 ? :monday : :sunday
  end
end
