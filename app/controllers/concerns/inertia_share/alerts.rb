# frozen_string_literal: true

module InertiaShare::Alerts
  extend ActiveSupport::Concern

  included do
    inertia_share alerts: -> {
      ::Alerts::Collector.for(current_user).map(&:to_h)
    }
  end
end
