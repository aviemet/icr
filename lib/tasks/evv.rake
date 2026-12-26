namespace :evv do
  desc "Queue geocoding for client addresses that have no coordinates"
  task geocode_addresses: :environment do
    abort "Set EVV_GEOCODER_URL before geocoding client addresses." if Evv::GeocodeAddressJob.endpoint.blank?

    pending = Contact::Address
      .where(latitude: nil)
      .where(contact_id: Contact.where(contactable_type: "Person", contactable_id: Client.select(:person_id)).select(:id))

    # Spaced out so the geocoder's rate limit is respected.
    pending.ids.each_with_index do |address_id, index|
      Evv::GeocodeAddressJob.set(wait: (index * 2).seconds).perform_later(address_id)
    end
    puts "Queued #{pending.count} addresses."
  end
end
