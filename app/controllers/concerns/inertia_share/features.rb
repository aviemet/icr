# frozen_string_literal: true

module InertiaShare::Features
  extend ActiveSupport::Concern

  included do
    inertia_share features: -> {
      {
        compliance_forms: Flipper.enabled?(:compliance_forms, current_user),
        medication_administration: Flipper.enabled?(:medication_administration, current_user),
        vendors: Flipper.enabled?(:vendors, current_user),
        evv_clock: Flipper.enabled?(:evv_clock, current_user),
      }
    }
  end
end
