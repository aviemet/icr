class HouseholdsController < ApplicationController
  include Searchable

  expose :households, -> { policy_scope(search(Household.includes_associated)) }
  expose :household, id: -> { params[:slug] }, scope: -> { policy_scope(household_member_scope) }, find_by: :slug

  sortable_fields %w(name)

  strong_params :household, permit: [
    :name,
    contact_attributes: StrongParams::CONTACT_ATTRIBUTES,
  ]

  # @route GET /households (households)
  def index
    authorize Household

    paginated_households = paginate(households, :households)
    page_households = paginated_households.to_a

    render inertia: "Households/Index", props: {
      households: -> { page_households.map { |record| record.render(:index) } },
      pagination: -> { {
        count: paginated_households.total_count,
        **pagination_data(paginated_households)
      } }
    }
  end

  # @route GET /households/:slug (household)
  def show
    authorize household

    render inertia: "Households/Show", props: {
      household: -> { household.render(:show) },
      can_update: -> { policy(household).update? },
      available_clients: -> {
        return [] unless policy(household).update?

        Client
          .joins(:person)
          .includes(:person)
          .where.not(id: HouseholdsClient.current.select(:client_id))
          .order("people.last_name ASC", "people.first_name ASC")
          .render(:options)
      },
    }
  end

  # @route GET /households/new (new_household)
  def new
    authorize Household.new
    render inertia: "Households/New", props: {
      household: Household.new.render(:form_data)
    }
  end

  # @route GET /households/:slug/edit (edit_household)
  def edit
    authorize household
    render inertia: "Households/Edit", props: {
      household: household.render(:edit)
    }
  end

  # @route GET /households/:slug/schedule (schedule_household)
  def schedule
    authorize household

    range_start, range_end = DateRangeCalculator.new(params).call

    render inertia: "Households/Schedule", props: {
      household: -> { household.render(:schedule) },
      directors: -> { Employees::DirectorRoster.call.render(:persisted) },
      schedule_clients: -> { household.clients.sort_by(&:created_at).map { |member| member.render(:schedule) } },
      coverage: -> { Clients::CoverageSerializer.render(Clients::CoverageGaps.coverage_for(household.clients)) },
      schedules: -> {
        Households::RenderSchedule.call(
          household: household,
          range_start: range_start,
          range_end: range_end,
        )
      },
    }
  end

  # @route POST /households (households)
  def create
    authorize Household.new
    household.assign_attributes(household_params)
    if household.save
      redirect_to household, notice: t("templates.controllers.notices.created", model: "Household")
    else
      redirect_to new_household_path, inertia: { errors: household.errors }
    end
  end

  # @route PATCH /households/:slug (household)
  # @route PUT /households/:slug (household)
  def update
    authorize household
    if household.update(household_params)
      redirect_to household_path(household, tab: params[:tab].presence || "profile"),
        notice: t("templates.controllers.notices.updated", model: "Household")
    else
      redirect_back_or_to edit_household_path(household), inertia: { errors: household.errors }
    end
  end

  # @route DELETE /households/:slug (household)
  def destroy
    authorize household
    household.destroy!
    redirect_to households_url, notice: t("templates.controllers.notices.destroyed", model: "Household")
  end

  private

  def household_member_scope
    return Household.includes_show if action_name == "show"
    return Household.includes_schedule if action_name == "schedule"

    Household.includes_associated
  end
end
