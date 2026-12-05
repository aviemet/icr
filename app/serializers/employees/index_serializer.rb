class Employees::IndexSerializer < Employees::PersistedSerializer
  has_one :current_pay_rate, serializer: Employee::PayRates::PersistedSerializer, optional: true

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

  type :string, optional: true
  def manager_name
    @object.primary_manager&.person&.name
  end

  type :string, optional: true
  def login_email
    @object.person&.user&.email
  end
end
