class ClientsController < ApplicationController
  include Searchable

  expose :clients, -> { index_clients }
  expose :client, id: -> { params[:slug] }, scope: -> { policy_scope(client_member_scope) }, find_by: :slug

  sortable_fields %w(active_at inactive_at number people.first_name people.last_name)

  filterable_fields :number, :active_at,
    first_name: { column: "people.first_name" },
    last_name: { column: "people.last_name" },
    uci_number: { column: :uci_number, type: :exact }

  strong_params :client, permit: [
    :person_id, :active_at, :inactive_at, :number, :color,
    :uci_number, :regional_center_id, :referred_by_other, :medi_cal_number,
    :ipp_starts_on, :ipp_ends_on, :ipp_review_on,
    :preferred_hospital, :preferred_language, :communication_notes,
    :ihss_authorized_hours, :ihss_share_of_cost, :ihss_notes,
    :requires_24_hour_coverage,
    person_attributes: [
      :id, :first_name, :last_name, :middle_name, :nick_name, :dob, :characteristics,
      contact_attributes: StrongParams::CONTACT_ATTRIBUTES,
    ],
  ]
  strong_params :login, permit: [:login_email, :manager_id]

  # @route GET /clients (clients)
  def index
    authorize Client

    paginated_clients = paginate(clients, :clients)
    page_clients = paginated_clients.to_a

    props = {
      clients: -> { page_clients.map { |record| record.render(:index) } },
      can_updates: -> {
        page_clients.to_h { |record| [record.id, policy(record).update?] }
      },
      pagination: -> { {
        count: paginated_clients.total_count,
        **pagination_data(paginated_clients)
      } },
      can_filter_caseload: -> { can_filter_caseload? },
      caseload_only: -> { caseload_only? },
    }

    render inertia: "Clients/Index", props: props
  end

  # @route GET /clients/:slug (client)
  def show
    authorize client

    SensitiveAccessEvent.record!(
      user: current_user,
      action: "client_show",
      record: client,
      request: request,
      metadata: { "surface" => "show" },
    )

    render inertia: "Clients/Show", props: {
      client: -> { client.render(:show) },
      can_update: -> { policy(client).update? },
      can_view_open_shifts: -> { Shifts::OpenVisibility.can_view?(current_user, client) },
      open_shifts_count: -> { Shifts::OpenVisibility.future_open_count_for_client(current_user, client) },
      training_options: -> {
        linked_ids = client.clients_trainings.map(&:training_id)
        Employee::Training.active.where.not(id: linked_ids).includes_index.order(:name).render(:options)
      },
      regional_center_options: -> { regional_center_options },
      facilitator_options: -> { facilitator_options },
      document_categories: -> { Category.type("Document").order(:name).render(:options) },
      matching_tag_options: -> { MatchingTag.active.ordered.render(:options) },
      isp_template_options: -> { IspTemplate.active.ordered.includes_associated.render(:options) },
      **medication_props,
    }
  end

  # @route GET /clients/new (new_client)
  def new
    authorize Client.new

    client = Client.new(regional_center_id: Company.instance.regional_center_id)

    render inertia: "Clients/New", props: {
      client: client.render(:form_data),
      regional_center_options: -> { regional_center_options },
      facilitator_options: -> { facilitator_options },
    }
  end

  # @route GET /clients/:slug/edit (edit_client)
  def edit
    authorize client

    render inertia: "Clients/Edit", props: {
      client: client.render(:edit),
      regional_center_options: -> { regional_center_options },
    }
  end

  # @route GET /clients/:slug/schedule (schedule_client)
  def schedule
    authorize client

    if (household = client.household)
      return redirect_to schedule_household_path(household, client: client.slug, **params.permit(:date, :view).to_h.symbolize_keys)
    end

    range_start, range_end = DateRangeCalculator.new(params).call
    masters = client.schedule_events_between(range_start, range_end)

    render inertia: "Clients/Schedule", props: {
      client: -> { client.render(:schedule) },
      directors: -> { Employees::DirectorRoster.call.render(:persisted) },
      can_update: -> { policy(client).update? },
      coverage: -> { Clients::CoverageSerializer.render(Clients::CoverageGaps.coverage_for([client]).sole) },
      schedules: lambda {
        Calendar::RenderSchedule.call(
          events: masters,
          range_start: range_start,
          range_end: range_end,
          view: :client,
        )
      },
    }
  end

  # @route POST /clients (clients)
  def create
    authorize Client.new

    client.assign_attributes(client_params)
    login = params.key?(:login) ? login_params : {}
    manager_id = login[:manager_id].presence

    created = People::CreateWithLogin.call(record: client, login_email: login[:login_email], invited_by: current_user) do
      ClientsManager.create!(client: client, manager_id: manager_id) if manager_id
    end

    if created
      redirect_to client_path(client), notice: t("templates.controllers.notices.created", model: "Client")
    else
      redirect_to new_client_path, inertia: { errors: client.errors }
    end
  rescue ActiveRecord::RecordInvalid => e
    redirect_to new_client_path, alert: e.record.errors.full_messages.to_sentence
  end

  # @route PATCH /clients/:slug (client)
  # @route PUT /clients/:slug (client)
  def update
    authorize client

    if client.update(client_params)
      redirect_to client_path(client, tab: params[:tab].presence || "profile"),
        notice: t("templates.controllers.notices.updated", model: "Client")
    else
      redirect_back_or_to edit_client_path(client), inertia: { errors: client.errors }
    end
  end

  # @route DELETE /clients/:slug (client)
  def destroy
    authorize client

    client.destroy!
    redirect_to clients_url, notice: t("templates.controllers.notices.destroyed", model: "Client")
  end

  private

  def medication_props
    return {} unless Flipper.enabled?(:medication_administration, current_user)

    access = Mar::Access.new(current_user)
    can_view_mar = access.view?(client)
    record_mar_view(can_view_mar)
    sample_prescription = Prescription.new(client:)
    administration_policy = policy(Mar::Administration)
    inventory_policy = policy(Mar::InventoryEntry)

    {
      medication_access: -> {
        {
          view_mar: can_view_mar,
          manage_orders: policy(sample_prescription).create?,
          receive_supply: inventory_policy.create?,
          adjust_supply: inventory_policy.adjust?,
          review: administration_policy.review?,
          med_pass: administration_policy.med_pass? && access.record_for?(client),
        }
      },
      pharmacy_options: -> { Pharmacy.ordered.render(:options) },
      witness_options: -> { Mar::WitnessOptions.call(exclude: access.employee).render(:member) },
      step_up: -> { Auth::StepUp.new(user: current_user, session:, request:).payload },
      mar_board: -> {
        next unless can_view_mar && params[:section] == "mar"

        Mar::MonthBoard.new(client:, month: Mar::MonthBoard.parse_month(params[:month])).payload
      },
      controlled_ledger: -> {
        next unless can_view_mar && params[:section] == "controlled"

        Mar::ControlledLedger.new(client:).payload
      },
    }
  end

  def record_mar_view(can_view_mar)
    return unless can_view_mar && %w[mar controlled].include?(params[:section])

    SensitiveAccessEvent.record!(
      user: current_user, action: "mar_show", record: client, request:, metadata: { "surface" => params[:section] },
    )
  end

  def client_member_scope
    return Client.includes_show if action_name == "show"
    return Client.includes_schedule if action_name == "schedule"

    Client.includes_associated
  end

  def index_clients
    relation = policy_scope(Client.includes_index)
    relation = basic_search(relation)
    relation = advanced_search(relation)
    relation = apply_filterable_defaults(relation)
    relation = caseload_scope(relation)

    sort(relation, Client)
  end

  def can_filter_caseload?
    return true if current_user&.admin?

    job_title = current_user&.person&.employee&.job_title
    job_title&.has_role?(:index, Client) || false
  end

  def caseload_only?
    return false unless can_filter_caseload?

    value = current_user.clients_caseload_only
    return ActiveModel::Type::Boolean.new.cast(value) unless value.nil?

    default_caseload_only?
  end

  def default_caseload_only?
    return false if current_user.admin?
    return false if Employees::DirectorRoster.current?(current_user.person&.employee)

    true
  end

  def caseload_scope(relation)
    return relation unless caseload_only?

    relation.where(id: managed_client_ids)
  end

  def sort(relation, model)
    column = people_sort_column
    return super if column.nil?

    direction = params[:direction].to_s == "desc" ? "DESC" : "ASC"
    relation.reorder(
      Arel.sql("(SELECT people.#{column} FROM people WHERE people.id = clients.person_id) #{direction}"),
    )
  end

  def people_sort_column
    sort_param = params[:sort].to_s
    return unless sort_param.start_with?("people.")

    column = sort_param.delete_prefix("people.")
    column if %w[first_name last_name].include?(column)
  end

  def managed_client_ids
    employee = current_user.person&.employee
    return ClientsManager.none.select(:client_id) unless employee

    ClientsManager.current.where(manager_id: employee.id).select(:client_id)
  end

  def regional_center_options
    RegionalCenter.active.ordered.includes(contact: :addresses).render(:options)
  end

  def facilitator_options
    Caseloads::FacilitatorRoster.call.map { |employee| Caseloads::FacilitatorSerializer.render(employee) }
  end
end
