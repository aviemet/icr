class Operations::Overview::IncidentsSerializer < BaseSerializer
  attributes(
    open_count: { type: :integer },
    awaiting_agency_count: { type: :integer },
  )
end
