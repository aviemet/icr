class OnCall::LogEntryListSerializer < BaseSerializer
  attributes(
    id: { type: :string },
    caller_name: { type: :string },
    caller_employee_id: { type: :string, optional: true },
    incident_report_id: { type: :string, optional: true },
    summary: { type: :string },
    action_taken: { type: :string, optional: true },
  )

  type :string
  def occurred_at
    @object.occurred_at&.iso8601
  end

  type :string
  def created_at
    @object.created_at&.iso8601
  end

  type :string
  def updated_at
    @object.updated_at&.iso8601
  end

  type "string[]"
  def client_ids
    ordered_clients.map(&:id)
  end

  type "string[]"
  def client_names
    ordered_clients.map { |client| client.person.name }
  end

  type :string
  def holder_name
    @object.on_call_period&.employee&.person&.name
  end

  attribute :escalated, type: :boolean do
    @object.escalated?
  end

  private

  def ordered_clients
    @object.clients.sort_by { |client| [client.person.last_name.to_s.downcase, client.person.first_name.to_s.downcase] }
  end
end
