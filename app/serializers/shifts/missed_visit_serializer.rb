class Shifts::MissedVisitSerializer < ApplicationSerializer
  object_as :shift, model: :Shift

  attributes(
    starts_at: { type: "Date" },
    ends_at: { type: "Date" },
  )

  type :string, optional: true
  def service_type_name
    @object.service_type&.name
  end

  type :string, optional: true
  def employee_name
    @object.employee&.person&.name
  end

  type "string[]"
  def client_names
    @object.calendar_event.clients.filter_map { |client| client.person&.name }
  end
end
