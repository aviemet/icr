class OnCall::UpdateSettings
  SCHEDULE_KEYS = %w[
    on_call_enabled
    on_call_job_title_ids
    on_call_rotation_starts_on
    on_call_duration_days
    on_call_handoff_time
    on_call_phone_mode
    on_call_shared_phone
  ].freeze

  Result = Struct.new(:errors, keyword_init: true) do
    def success?
      errors.empty?
    end
  end

  def self.call(attributes:, employee_ids: nil)
    new(attributes: attributes, employee_ids: employee_ids).call
  end

  def initialize(attributes:, employee_ids: nil)
    @attributes = normalize(attributes.to_h.stringify_keys)
    @employee_ids = employee_ids.nil? ? nil : Array(employee_ids).map(&:to_s).compact_blank.uniq
  end

  def call
    configuration_errors = validate_configuration
    return Result.new(errors: configuration_errors) if configuration_errors.any?

    errors = []
    schedule_changed = false
    ActiveRecord::Base.transaction do
      previous_schedule = schedule_values
      previous_member_ids = member_ids

      @attributes.each do |key, value|
        Setting.public_send("#{key}=", value)
      end

      errors = sync_members
      raise ActiveRecord::Rollback if errors.any?

      schedule_changed = schedule_changed?(previous_schedule) || member_ids != previous_member_ids
    end

    if errors.empty?
      added_members = OnCall::Rotation::AutoAdd.call(apply_edit: false)
      OnCall::Periods::ApplyEdit.call(effective_at: Time.current) if schedule_changed || added_members.any?
    end

    Result.new(errors: errors)
  rescue ActiveRecord::RecordInvalid => e
    Result.new(errors: e.record.errors.full_messages)
  end

  private

  def normalize(attributes)
    attributes["on_call_enabled"] = ActiveModel::Type::Boolean.new.cast(attributes["on_call_enabled"]) if attributes.key?("on_call_enabled")
    attributes["on_call_label"] = Setting::DEFAULT_SETTINGS[:on_call_label] if attributes.key?("on_call_label") && attributes["on_call_label"].blank?
    attributes["on_call_auto_add_members"] = ActiveModel::Type::Boolean.new.cast(attributes["on_call_auto_add_members"]) if attributes.key?("on_call_auto_add_members")
    attributes["on_call_job_title_ids"] = Array(attributes["on_call_job_title_ids"]).map(&:to_s).compact_blank.uniq if attributes.key?("on_call_job_title_ids")
    attributes["on_call_requirement_ids"] = Array(attributes["on_call_requirement_ids"]).map(&:to_s).compact_blank.uniq if attributes.key?("on_call_requirement_ids")
    attributes
  end

  def schedule_values
    SCHEDULE_KEYS.index_with { |key| Setting.public_send(key.to_s) }
  end

  def schedule_changed?(previous_schedule)
    @attributes.slice(*SCHEDULE_KEYS).any? do |key, value|
      comparable(previous_schedule[key]) != comparable(value)
    end
  end

  def comparable(value)
    value.is_a?(Array) ? value.map(&:to_s).sort : value.to_s
  end

  def member_ids
    OnCall::RotationMember.ordered.pluck(:employee_id).map(&:to_s)
  end

  def sync_members
    return [] if @employee_ids.nil?

    eligible_ids = OnCall::Schedule.new(job_title_ids: merged_job_title_ids).eligible_employees.pluck(:id).map(&:to_s)
    return ["Only employees with an on-call job title can join the rotation"] if (@employee_ids - eligible_ids).any?

    removed_ids = member_ids - @employee_ids
    Setting.on_call_removed_employee_ids = ((Array(Setting.on_call_removed_employee_ids).map(&:to_s) + removed_ids) - @employee_ids).uniq

    OnCall::RotationMember.where.not(employee_id: @employee_ids).destroy_all
    @employee_ids.each.with_index do |employee_id, position|
      OnCall::RotationMember.find_or_initialize_by(employee_id: employee_id).update!(position: position)
    end

    []
  end

  def merged_job_title_ids
    Array(@attributes.fetch("on_call_job_title_ids") { Setting.on_call_job_title_ids }).map(&:to_s).compact_blank
  end

  def validate_configuration
    return [] if @attributes.keys == ["on_call_enabled"] && @employee_ids.nil?

    merged = schedule_values.merge(@attributes.slice(*SCHEDULE_KEYS))
    return [] unless merged["on_call_enabled"]

    errors = []
    errors << "Choose at least one on-call job title" if Array(merged["on_call_job_title_ids"]).blank?
    errors << "Choose the rotation start date" if merged["on_call_rotation_starts_on"].blank?
    shared = merged["on_call_phone_mode"] == Setting::ON_CALL_PHONE_MODES[:shared]
    errors << "Enter the shared on-call phone number" if shared && merged["on_call_shared_phone"].blank?
    errors
  end
end
