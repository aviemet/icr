class ClientsController < ApplicationController
  include Searchable

  expose :clients, -> { index_clients }
  expose :client, id: -> { params[:slug] }, scope: -> { policy_scope(Client.includes_associated) }, find_by: :slug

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
    person_attributes: [
      :id, :first_name, :last_name, :middle_name, :nick_name, :dob, :characteristics,
      contact_attributes: [
        :id,
        addresses_attributes: [
          :id, :name, :address, :address_2, :city, :region, :postal, :country, :notes, :category_id, :_destroy,
        ],
        phones_attributes: [
          :id, :name, :number, :extension, :notes, :category_id, :_destroy,
        ],
        emails_attributes: [
          :id, :name, :email, :notes, :category_id, :_destroy,
        ],
      ],
    ],
    life_detail_attributes: [
      :id, :adls, :adaptive_supports, :behavior_supports, :routines, :risk_flags,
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
        count: clients.count,
        **pagination_data(paginated_clients)
      } },
      can_filter_caseload: -> { can_filter_caseload? },
      caseload_only: -> { caseload_only? },
    }
    props[:assigned_to_me] = -> { assigned_to_viewer(page_clients) } if can_filter_caseload?

    render inertia: "Clients/Index", props: props
  end

  # @route GET /clients/:slug (client)
  def show
    authorize client

    client_for_show = Client.includes_show.find(client.id)
    SensitiveAccessEvent.record!(
      user: current_user,
      action: "client_show",
      record: client,
      request: request,
      metadata: { "surface" => "show" },
    )

    render inertia: "Clients/Show", props: {
      client: -> { client_for_show.render(:show) },
      can_update: -> { policy(client).update? },
      can_view_open_shifts: -> { Shifts::OpenVisibility.can_view?(current_user, client) },
      open_shifts_count: -> { Shifts::OpenVisibility.future_open_count_for_client(current_user, client) },
      training_options: -> {
        linked_ids = client_for_show.clients_trainings.map(&:training_id)
        Employee::Training.active.where.not(id: linked_ids).order(:name).render(:options)
      },
      regional_center_options: -> { regional_center_options },
      facilitator_options: -> { facilitator_options },
      document_categories: -> { Category.type("Document").order(:name).render(:options) },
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

    client_for_show = Client.includes_show.find(client.id)

    range_start, range_end = DateRangeCalculator.new(params).call
    masters = client.schedule_events_between(range_start, range_end)

    render inertia: "Clients/Schedule", props: {
      client: -> { client_for_show.render(:show) },
      directors: -> { Employees::DirectorRoster.call.render(:persisted) },
      can_update: -> { policy(client).update? },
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

  def index_clients
    relation = policy_scope(Client.includes_associated)
    relation = basic_search(relation)
    relation = advanced_search(relation)
    relation = apply_filterable_defaults(relation)
    relation = caseload_scope(relation)
    return assigned_sort(relation) if sorting_by_assigned?
    return relation if params[:sort] == "assigned"

    sort(relation, Client)
  end

  def can_filter_caseload?
    return true if current_user&.has_role?(:admin)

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
    return false if current_user.has_role?(:admin)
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

  def sorting_by_assigned?
    params[:sort] == "assigned" && can_filter_caseload?
  end

  def assigned_sort(relation)
    direction = params[:direction].to_s == "desc" ? "DESC" : "ASC"
    rank = Arel.sql(
      "CASE WHEN clients.id IN (#{managed_client_ids.to_sql}) THEN 1 ELSE 0 END #{direction}",
    )

    relation.joins(:person).reorder(
      rank,
      Arel.sql("people.last_name ASC"),
      Arel.sql("people.first_name ASC"),
    )
  end

  def managed_client_ids
    employee = current_user.person&.employee
    return ClientsManager.none.select(:client_id) unless employee

    ClientsManager.current.where(manager_id: employee.id).select(:client_id)
  end

  def assigned_to_viewer(page_clients)
    managed_ids = ClientsManager.current.where(
      manager_id: current_user.person&.employee&.id,
      client_id: page_clients.map(&:id),
    ).pluck(:client_id)
    managed_lookup = managed_ids.index_with(true)

    page_clients.to_h { |record| [record.id, managed_lookup.key?(record.id)] }
  end

  def regional_center_options
    RegionalCenter.active.ordered.includes(contact: :addresses).render(:options)
  end

  def facilitator_options
    Caseloads::FacilitatorRoster.call.map { |employee| Caseloads::FacilitatorSerializer.render(employee) }
  end
end
