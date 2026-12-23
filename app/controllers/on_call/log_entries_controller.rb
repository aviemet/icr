class OnCall::LogEntriesController < ApplicationController
  sortable_fields %w(occurred_at caller_name created_at updated_at)

  filterable_fields :caller_name,
    occurred_at: { type: :date_range, column: "on_call_log_entries.occurred_at" },
    created_at: { type: :date_range }

  strong_params :log_entry, permit: [
    :occurred_at,
    :caller_name,
    :caller_employee_id,
    :summary,
    :action_taken,
    { client_ids: [] },
  ]

  # @route GET /on_call/log (on_call_log_entries)
  def index
    authorize OnCall::LogEntry

    entries = search(policy_scope(OnCall::LogEntry.includes_index))
    entries = entries.newest_first if params[:sort].blank?
    paginated = paginate(entries, :on_call_log_entries)
    assignment = OnCall::CurrentAssignment.call

    render inertia: "Operations/OnCall/Log", props: {
      log_entries: -> { OnCall::LogEntryListSerializer.many(paginated) },
      pagination: -> { {
        count: entries.count,
        **pagination_data(paginated),
      } },
      current: -> { assignment && Dashboard::Stats::OnCallSerializer.one(assignment) },
      label: -> { Setting.on_call_label },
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

    render inertia: "Operations/OnCall/Log/Show", props: {
      log_entry: -> { OnCall::LogEntrySerializer.one(entry) },
      history: -> { version_history(entry) },
      reported_to_employee_options: -> { reported_to_employee_options },
      can_update: -> { policy(entry).update? },
      can_escalate: -> { policy(entry).escalate? },
    }
  end

  # @route GET /on_call/log/new (new_on_call_log_entry)
  def new
    authorize OnCall::LogEntry

    render inertia: "Operations/OnCall/Log/New", props: {
      caller_employee_groups: -> { caller_employee_groups },
      client_options: -> { client_options },
    }
  end

  # @route GET /on_call/log/:id/edit (edit_on_call_log_entry)
  def edit
    entry = log_entry
    authorize entry

    render inertia: "Operations/OnCall/Log/Edit", props: {
      log_entry: -> { OnCall::LogEntrySerializer.one(entry) },
      caller_employee_groups: -> { caller_employee_groups },
      client_options: -> { client_options },
    }
  end

  # @route POST /on_call/log (on_call_log_entries)
  def create
    authorize OnCall::LogEntry

    entry = OnCall::LogEntry.new(log_entry_params)

    if entry.save
      OnCall::LogEntries::NotifyFacilitators.call(log_entry: entry)
      redirect_to on_call_log_entry_path(entry), notice: t("templates.controllers.notices.created", model: "Log entry")
    else
      redirect_to new_on_call_log_entry_path, inertia: { errors: entry.errors }
    end
  end

  # @route PATCH /on_call/log/:id (on_call_log_entry)
  # @route PUT /on_call/log/:id (on_call_log_entry)
  def update
    entry = log_entry
    authorize entry

    if entry.update(log_entry_params)
      OnCall::LogEntries::NotifyFacilitators.call(log_entry: entry)
      redirect_to on_call_log_entry_path(entry), notice: t("templates.controllers.notices.updated", model: "Log entry")
    else
      redirect_to edit_on_call_log_entry_path(entry), inertia: { errors: entry.errors }
    end
  end

  # @route POST /on_call/log/:id/escalate (escalate_on_call_log_entry)
  def escalate
    entry = log_entry
    authorize entry, :escalate?

    result = OnCall::LogEntries::Escalate.call(
      log_entry: entry,
      reporter: current_user.person&.employee,
      reported_to: Employee.find_by(id: escalate_params[:reported_to_employee_id]),
      client: Client.find_by(id: escalate_params[:client_id]),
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

  def escalate_params
    params.permit(:client_id, :reported_to_employee_id)
  end

  def version_history(entry)
    versions = entry.versions.reorder(created_at: :desc).to_a
    users_by_id = User.includes(:person).where(id: versions.filter_map(&:whodunnit).uniq).index_by { |user| user.id.to_s }

    versions.map do |version|
      user = users_by_id[version.whodunnit.to_s]
      {
        id: version.id.to_s,
        event: version.event,
        created_at: version.created_at.iso8601,
        editor_name: user&.person&.name || user&.email,
        changed_fields: version.changeset&.keys || [],
      }
    end
  end

  def client_options
    Client.includes(:person, current_manager: :person)
      .joins(:person)
      .order("people.last_name ASC, people.first_name ASC")
      .map { |client|
        {
          value: client.id.to_s,
          label: client.person.name,
          facilitator_name: client.current_manager&.person&.name,
        }
      }
  end

  def reported_to_employee_options
    OnCall::Schedule.new.eligible_employees
      .joins(:person)
      .order("people.last_name ASC, people.first_name ASC")
      .map { |employee|
        {
          value: employee.id.to_s,
          label: employee.person.name,
        }
      }
  end

  def caller_employee_groups
    employees = Employee.actively_employed
      .includes(:person, :job_title)
      .joins(:person)
      .order("people.last_name ASC, people.first_name ASC")

    grouped = employees.group_by(&:job_title)

    ordered_titles = grouped.keys.compact.sort_by { |title|
      [title.slug == "attendant" ? 0 : 1, title.name.to_s.downcase]
    }

    groups = ordered_titles.filter_map { |title|
      members = grouped[title]
      next if members.blank?

      {
        group: title.name,
        items: members.map { |employee|
          {
            value: employee.id,
            label: employee.person.name,
          }
        },
      }
    }

    ungrouped = grouped[nil]
    if ungrouped.present?
      groups << {
        group: I18n.t("views.on_call.log.form.other_employees"),
        items: ungrouped.map { |employee|
          {
            value: employee.id,
            label: employee.person.name,
          }
        },
      }
    end

    groups
  end
end
