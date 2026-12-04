class OnCall::LogEntryListSerializer < BaseSerializer
  attributes(
    id: { type: :string },
    caller_name: { type: :string },
    client_id: { type: :string, optional: true },
    incident_report_id: { type: :string, optional: true },
  )

  type :string
  def occurred_at
    @object.occurred_at&.iso8601
  end

  type :string, optional: true
  def client_name
    @object.client&.person&.name
  end

  type :string
  def holder_name
    @object.on_call_period&.employee&.person&.name
  end
end
