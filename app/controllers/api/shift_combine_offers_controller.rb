class Api::ShiftCombineOffersController < Api::ApiController
  # @route GET /api/shift_combine_offers (api_shift_combine_offers)
  def index
    authorize Calendar::Event, :create?

    offers = if params[:shift_id].present?
               shift = Shift.find(params.expect(:shift_id))
               Shifts::CombineOffers.for_shift(shift)
             else
               Shifts::CombineOffers.for_clients(offer_clients)
             end

    render json: offers.map { |offer| serialize_offer(offer) }
  end

  private

  def offer_clients
    if params[:household_slug].present?
      household = Household.find_by!(slug: params.expect(:household_slug))
      authorize household, :show?
      household.clients
    elsif params[:client_slug].present?
      client = Client.find_by!(slug: params.expect(:client_slug))
      authorize client, :show?
      [client]
    else
      []
    end
  end

  def serialize_offer(offer)
    {
      earlier_shift_id: offer.earlier_shift_id,
      later_shift_id: offer.later_shift_id,
      employee_id: offer.employee_id,
      employee_name: offer.employee_name,
      starts_at: offer.starts_at,
      ends_at: offer.ends_at,
      service_type_id: offer.service_type_id,
      client_ids: offer.client_ids,
    }
  end
end
