class ErrorsController < ApplicationController
  # Important: Skip the error handling for this controller to prevent infinite redirects
  skip_before_action :verify_authenticity_token, only: [:show]

  # Most important - remove the error handling for this controller!
  def self.skip_handle_exceptions # rubocop:disable Naming/PredicateMethod
    true
  end

  def show
    response.status = params[:status].to_i

    server_error = flash[:server_error] if flash[:server_error].present?
    url = flash[:url]
    # Render the error page
    render inertia: "Errors/Show", props: {
      status: params[:status],
      server_error: server_error,
      url: url,
    }
  end
end
