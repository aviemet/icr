class ApplicationController < ActionController::Base
  include Pundit::Authorization

  before_action :set_paper_trail_whodunnit

  include Authentication
  include DevActsAs
  include InertiaCsrf
  include Localization
  include Searchable
  include StrongParams

  include InertiaShare::Auth
  include InertiaShare::Flash
  include InertiaShare::Alerts
  include InertiaShare::Settings
  include InertiaShare::Permissions
  include InertiaShare::Features
  include InertiaShare::CombineOffer
  include InertiaShare::Menu

  include FeatureFlagged
  include ErrorHandling
  include Authorization

  private

  def inertia_partial_data_request?
    request.headers["X-Inertia-Partial-Data"].present?
  end
end
