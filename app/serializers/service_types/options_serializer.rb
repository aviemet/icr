class ServiceTypes::OptionsSerializer < ApplicationSerializer
  object_as :service_type, model: "ServiceType"

  include Persisted

  attributes(
    :name,
    :slug,
    :color,
    :border_left_color,
    :bar_left_color,
    :bar_right_color,
    :billable,
    :counts_toward_coverage,
    :payable,
    :requires_notes,
    :allows_shift_notes,
    :tracks_mileage,
    :active,
  )
end
