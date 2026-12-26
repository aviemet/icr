# == Schema Information
#
# Table name: addresses
#
#  id          :uuid             not null, primary key
#  address     :string           not null
#  address_2   :string
#  city        :string
#  country     :integer
#  geocoded_at :datetime
#  latitude    :decimal(10, 7)
#  longitude   :decimal(10, 7)
#  name        :string
#  notes       :text
#  postal      :string
#  region      :string
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  category_id :uuid             not null
#  contact_id  :uuid
#
# Indexes
#
#  index_addresses_on_category_id  (category_id)
#  index_addresses_on_contact_id   (contact_id)
#
# Foreign Keys
#
#  fk_rails_...  (category_id => categories.id)
#  fk_rails_...  (contact_id => contacts.id)
#
class Contact::Address < ApplicationRecord
  self.table_name = "addresses"

  STREET_ADDRESS_FIELDS = %w(address address_2 city region postal).freeze

  include PgSearchable
  pg_search_config(
    against: [:name, :address, :address_2, :city, :region, :postal, :notes, :country],
  )

  include Categorizable

  resourcify

  enum :country, ISO3166::Country.codes

  before_update :clear_stale_coordinates, if: :street_address_changing?
  before_destroy :nullify_primary_address

  belongs_to :contact

  validates :address, :name, presence: true
  validates :latitude, numericality: { greater_than_or_equal_to: -90, less_than_or_equal_to: 90 }, allow_nil: true
  validates :longitude, numericality: { greater_than_or_equal_to: -180, less_than_or_equal_to: 180 }, allow_nil: true

  after_commit :enqueue_geocoding, on: [:create, :update], if: :should_geocode?

  def coordinates?
    latitude.present? && longitude.present?
  end

  def full_street_address
    [address, address_2, city, region, postal].compact_blank.join(", ")
  end

  private

  def street_address_changing?
    changed.intersect?(STREET_ADDRESS_FIELDS)
  end

  # Coordinates describe the previous address unless they were set in the same save.
  def clear_stale_coordinates
    return if will_save_change_to_latitude? || will_save_change_to_longitude?

    assign_attributes(latitude: nil, longitude: nil, geocoded_at: nil)
  end

  def should_geocode?
    return false if coordinates?
    return false unless saved_changes.keys.intersect?(STREET_ADDRESS_FIELDS)

    Evv::GeocodeAddressJob.applies_to?(self)
  end

  def enqueue_geocoding
    Evv::GeocodeAddressJob.perform_later(id)
  end

  def nullify_primary_address
    return unless contact.primary_address == self

    contact.update!(primary_address: nil)
  end
end
