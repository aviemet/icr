class Shifts::ReviewSerializer < ShiftSerializer
  include Persisted

  attributes(
    :facilitator_approved_at,
    :ihss,
    starts_at: { type: "Date" },
    ends_at: { type: "Date" },
  )

  type "number", optional: true
  def ihss_hours
    return unless @object.respond_to?(:ihss_hours)

    @object.ihss_hours
  end

  type :string, optional: true
  def client_id
    @object.calendar_event&.clients&.first&.id.to_s.presence
  end

  type :string
  def shift_id
    @object.respond_to?(:shift_id) ? @object.shift_id.to_s : @object.id.to_s
  end

  attribute :is_recurring, type: :boolean do
    @object.respond_to?(:recurring_occurrence?) ? @object.recurring_occurrence? : false
  end

  type "Date", optional: true
  def full_starts_at
    return unless @object.respond_to?(:full_starts_at)

    @object.full_starts_at
  end

  type "Date", optional: true
  def full_ends_at
    return unless @object.respond_to?(:full_ends_at)

    @object.full_ends_at
  end

  type :string, optional: true
  def clock_entry_id
    return unless @object.respond_to?(:clock_entry)

    @object.clock_entry&.id
  end

  attribute :clock_missing, type: :boolean, optional: true do
    Evv::ClockRequirement.issue_for(@object) == :missing
  end

  type "Date", optional: true
  def scheduled_starts_at
    return unless @object.respond_to?(:scheduled_starts_at)

    @object.scheduled_starts_at
  end

  type "Date", optional: true
  def scheduled_ends_at
    return unless @object.respond_to?(:scheduled_ends_at)

    @object.scheduled_ends_at
  end

  type "Date", optional: true
  def occurrence_starts_at
    return unless @object.respond_to?(:occurrence_starts_at)

    @object.occurrence_starts_at
  end

  type :string
  def client_name
    clients = @object.calendar_event&.clients

    clients.map(&:full_name).compact.join(", ")
  end

  type :string
  def client_slug
    @object.calendar_event&.clients&.first&.slug
  end

  type :string
  def employee_name
    @object.employee&.full_name.presence || @object.employee&.name || "-"
  end

  has_one :last_editor, serializer: Shifts::LastEditorSerializer, optional: true do
    @object.instance_variable_get(:@_last_editor)
  end
end
