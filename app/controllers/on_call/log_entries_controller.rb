class OnCall::LogEntriesController < ApplicationController
  # @route GET /on_call/log (on_call_log_entries)
  def index
    authorize OnCall::LogEntry

    entries = paginate(OnCall::LogEntry.includes_associated.newest_first, nil)

    render inertia: "OnCall/Log/index", props: {
      log_entries: -> { OnCall::LogEntryListSerializer.many(entries) },
      pagination: -> { pagination_data(entries) },
    }
  end

  # @route GET /on_call/log/:id (on_call_log_entry)
  def show
    entry = log_entry
    authorize entry

    SensitiveAccessEvent.record!(
      user: current_user,
      action: "on_call_log_entry_show",
      record: entry,
      request: request,
      metadata: { version_count: entry.versions.size },
    )

    render inertia: "OnCall/Log/Show", props: {
      log_entry: -> { OnCall::LogEntrySerializer.one(entry) },
      history: -> { version_history(entry) },
    }
  end

  # @route POST /on_call/log (on_call_log_entries)
  def create
    authorize OnCall::LogEntry

    entry = OnCall::LogEntry.new(log_entry_params)

    if entry.save
      redirect_to on_call_log_entry_path(entry), notice: t("templates.controllers.notices.created", model: "Log entry")
    else
      redirect_to on_call_log_entries_path, inertia: { errors: entry.errors }
    end
  end

  # @route PATCH /on_call/log/:id (on_call_log_entry)
  # @route PUT /on_call/log/:id (on_call_log_entry)
  def update
    entry = log_entry
    authorize entry

    if entry.update(log_entry_params)
      redirect_to on_call_log_entry_path(entry), notice: t("templates.controllers.notices.updated", model: "Log entry")
    else
      redirect_to on_call_log_entry_path(entry), inertia: { errors: entry.errors }
    end
  end

  # @route POST /on_call/log/:id/escalate (escalate_on_call_log_entry)
  def escalate
    entry = log_entry
    authorize entry, :escalate?

    result = OnCall::LogEntries::Escalate.call(
      log_entry: entry,
      reporter: current_user.person&.employee,
      reported_to: Employee.find_by(id: params[:reported_to_employee_id]),
      client: Client.find_by(id: params[:client_id]),
    )

    if result.success?
      redirect_to incident_report_path(result.incident_report), notice: t("templates.controllers.notices.created", model: "Incident report")
    else
      errors = ActiveModel::Errors.new(OnCall::LogEntry).tap do |collected|
        result.errors.each { |message| collected.add(:base, message) }
      end
      redirect_to on_call_log_entry_path(entry), inertia: { errors: errors }
    end
  end

  private

  def log_entry
    @log_entry ||= OnCall::LogEntry.includes_associated.find(params.expect(:id))
  end

  def log_entry_params
    params.expect(log_entry: [:occurred_at, :caller_name, :summary, :action_taken, :client_id])
  end

  def version_history(entry)
    entry.versions.reorder(created_at: :desc).map do |version|
      {
        id: version.id.to_s,
        event: version.event,
        created_at: version.created_at.iso8601,
        editor_name: editor_name_for(version.whodunnit),
        changed_fields: version.changeset&.keys || [],
      }
    end
  end

  def editor_name_for(whodunnit)
    return nil if whodunnit.blank?

    user = User.find_by(id: whodunnit)
    user&.person&.name || user&.email
  end
end
