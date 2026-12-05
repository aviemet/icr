class Clients::IndexSerializer < Clients::PersistedSerializer
  has_one :household, serializer: Households::PersistedSerializer

  type :string
  def status
    @object.active? ? "active" : "inactive"
  end

  type :string, optional: true
  def facilitator_name
    @object.current_manager&.person&.name
  end

  type :string, optional: true
  def phone_number
    @object.person&.contact&.resolved_primary_phone&.number
  end

  type :string, optional: true
  def email_address
    @object.person&.contact&.resolved_primary_email&.email
  end

  type :string, optional: true
  def city
    address = @object.person&.contact&.resolved_primary_address
    return if address.nil?

    [address.city, address.region].compact_blank.join(", ").presence
  end
end
