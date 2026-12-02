class Employees::IndexSerializer < Employees::PersistedSerializer
  has_one :current_pay_rate, serializer: Employee::PayRates::PersistedSerializer, optional: true

  type :string, optional: true
  def phone_number
    preferred_contact_record(:phones, :primary_phone_id)&.number
  end

  type :string, optional: true
  def email_address
    preferred_contact_record(:emails, :primary_email_id)&.email
  end

  type :string, optional: true
  def city
    address = preferred_contact_record(:addresses, :primary_address_id)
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

  private

  def preferred_contact_record(association_name, primary_foreign_key)
    contact = @object.person&.contact
    return if contact.nil?

    records = contact.public_send(association_name).to_a
    return if records.empty?

    primary_id = contact.public_send(primary_foreign_key)
    records.find { |record| record.id == primary_id } || records.first
  end
end
