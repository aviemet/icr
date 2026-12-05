require "active_support/concern"

module ErrorHandling
  extend ActiveSupport::Concern

  included do
    # Order matters: more general errors first, more specific errors last.
    # ApplicationController includes Authorization after this concern so
    # Pundit::NotAuthorizedError keeps the flash + redirect handler.

    rescue_from(StandardError) do |exception|
      handle_exception(exception, 500)
    end

    rescue_from(
      Net::OpenTimeout,
      Net::ReadTimeout,
      Errno::ECONNREFUSED,
    ) do |exception|
      handle_exception(exception, 503)
    end

    rescue_from(
      ActiveRecord::RecordNotFound,
      ActionController::RoutingError,
      AbstractController::ActionNotFound,
    ) do |exception|
      handle_exception(exception, 404)
    end

    protected

    def handle_exception(exception, status)
      raise exception if Rails.env.test?
      raise exception if respond_to?(:skip_handle_exceptions) && skip_handle_exceptions

      logger.error exception

      error_details = if Rails.env.development?
                        {
                          message: exception.message,
                          backtrace: Array(exception.backtrace),
                          class: exception.class.name,
                        }
                      end

      render inertia: "Errors/Show",
             props: {
               status: status,
               server_error: error_details,
               url: request.original_url,
             },
             status: status
    end
  end
end
