class Clients::IndexSerializer < ApplicationSerializer
  object_as :client, model: "Client"

  include Persisted

  attributes(
    :slug,
    :number,
    :active_at,
    :inactive_at,
    :uci_number,
    :medi_cal_number,
    :ipp_starts_on,
    :ipp_ends_on,
    :ipp_review_on,
    :preferred_hospital,
    :preferred_language,
    :communication_notes,
    :ihss_authorized_hours,
    :ihss_share_of_cost,
    :ihss_notes,
  )

  belongs_to :person, serializer: People::OptionsSerializer
  has_one :household, serializer: Households::OptionsSerializer, optional: true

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

  type :string, optional: true
  delegate :referral_label, to: :@object
end
