# frozen_string_literal: true

class Clients::CoverageSerializer < BaseSerializer
  attributes(
    client_id: { type: :string },
    requires_24_hour_coverage: { type: :boolean },
    coverage_scheduled_through: { type: :string, optional: true },
  )
end
