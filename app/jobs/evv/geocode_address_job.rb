require "net/http"
require "json"

module Evv
  class GeocodeAddressJob < ApplicationJob
    queue_as :default

    # Client addresses are PHI, so they go only to a geocoder the agency has configured.
    def self.endpoint
      ENV["EVV_GEOCODER_URL"].presence
    end

    def self.applies_to?(address)
      return false if endpoint.blank? || Flipper[:evv_clock].off?

      contactable = address.contact&.contactable
      contactable.is_a?(Person) && contactable.client.present?
    end

    def perform(address_id)
      address = Contact::Address.find_by(id: address_id)
      return if address.blank? || !self.class.applies_to?(address)

      query = address.full_street_address
      return if query.blank?

      coords = fetch_coordinates(query, address_id: address.id)
      return if coords.blank?

      address.update!(
        latitude: coords[:latitude],
        longitude: coords[:longitude],
        geocoded_at: Time.current,
      )
    end

    private

    def fetch_coordinates(query, address_id:)
      uri = URI(self.class.endpoint)
      uri.query = URI.encode_www_form(q: query, format: "json", limit: 1)

      request = Net::HTTP::Get.new(uri)
      request["User-Agent"] = "ICR-EVV/1.0"

      response = Net::HTTP.start(uri.hostname, uri.port, use_ssl: uri.scheme == "https", open_timeout: 5, read_timeout: 5) do |http|
        http.request(request)
      end

      return nil unless response.is_a?(Net::HTTPSuccess)

      parsed = JSON.parse(response.body)
      first = parsed.is_a?(Array) ? parsed.first : nil
      return nil if first.blank? || first["lat"].blank? || first["lon"].blank?

      {
        latitude: BigDecimal(first["lat"].to_s),
        longitude: BigDecimal(first["lon"].to_s),
      }
    rescue StandardError => e
      Rails.logger.warn("Evv::GeocodeAddressJob failed for address_id=#{address_id}: #{e.class}")
      nil
    end
  end
end
