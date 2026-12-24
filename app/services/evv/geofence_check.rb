module Evv
  class GeofenceCheck
    EARTH_RADIUS_METERS = 6_371_000.0
    RADIANS_PER_DEGREE = Math::PI / 180.0

    Result = Data.define(:status, :distance_m) do
      def in_range?
        status == "in_range"
      end

      def out_of_range?
        status == "out_of_range"
      end

      def unavailable?
        status == "unavailable"
      end
    end

    def self.call(shift:, latitude:, longitude:, radius_meters: Setting.evv_geofence_radius_meters)
      new(shift: shift, latitude: latitude, longitude: longitude, radius_meters: radius_meters).call
    end

    def self.haversine_distance_meters(lat1, lng1, lat2, lng2)
      dlat = (lat2.to_f - lat1.to_f) * RADIANS_PER_DEGREE
      dlng = (lng2.to_f - lng1.to_f) * RADIANS_PER_DEGREE
      rad_lat1 = lat1.to_f * RADIANS_PER_DEGREE
      rad_lat2 = lat2.to_f * RADIANS_PER_DEGREE

      a = (Math.sin(dlat / 2.0)**2) +
        (Math.cos(rad_lat1) * Math.cos(rad_lat2) * (Math.sin(dlng / 2.0)**2))
      c = 2.0 * Math.atan2(Math.sqrt(a), Math.sqrt(1.0 - a))
      (EARTH_RADIUS_METERS * c).round(2)
    end

    def initialize(shift:, latitude:, longitude:, radius_meters:)
      @shift = shift
      @latitude = latitude
      @longitude = longitude
      @radius_meters = radius_meters.to_f
    end

    def call
      return Result.new(status: "unavailable", distance_m: nil) if @latitude.blank? || @longitude.blank?

      target_addresses = geocoded_client_addresses
      return Result.new(status: "unavailable", distance_m: nil) if target_addresses.empty?

      nearest_distance = target_addresses.map do |address|
        self.class.haversine_distance_meters(@latitude, @longitude, address.latitude, address.longitude)
      end.min

      status = nearest_distance <= @radius_meters ? "in_range" : "out_of_range"
      Result.new(status: status, distance_m: nearest_distance)
    end

    private

    def geocoded_client_addresses
      clients = @shift.calendar_event&.clients || []
      clients.filter_map do |client|
        contact = client.person&.contact
        next if contact.blank?

        primary = contact.primary_address_id.present? ? contact.addresses.find_by(id: contact.primary_address_id) : nil
        candidate = primary&.coordinates? ? primary : contact.addresses.where.not(latitude: nil).where.not(longitude: nil).first
        candidate if candidate&.coordinates?
      end
    end
  end
end
