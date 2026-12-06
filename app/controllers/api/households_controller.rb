class Api::HouseholdsController < ApplicationController
  expose :household, id: -> { params[:slug] }, scope: -> { policy_scope(Household) }, find_by: :slug

  # @route GET /api/households/:slug/schedule {param: :slug} (api_household_schedule)
  def schedule
    authorize household, :schedule?

    range_start, range_end = DateRangeCalculator.new(params).call

    render json: Households::RenderSchedule.call(
      household: household,
      range_start: range_start,
      range_end: range_end,
    )
  end

  # @route GET /api/households/:slug/schedule/coverage {param: :slug} (api_household_schedule_coverage)
  def schedule_coverage
    authorize household, :schedule?

    render json: Clients::CoverageSerializer.render(Clients::CoverageGaps.coverage_for(household.clients))
  end
end
