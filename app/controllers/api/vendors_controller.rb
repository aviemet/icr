class Api::VendorsController < Api::ApiController
  expose :vendors, -> { policy_scope(Vendor.includes_associated) }

  # @route GET /api/options/vendors (api_vendors_options)
  def options
    authorize Vendor, :index?
    render json: vendors.order(:name).render(:options)
  end
end
