require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Api::ShiftCombines", type: :request do
  login_user(:admin)

  describe "GET /api/shift_combine_offers" do
    it "returns combine offers for a client" do
      Category.type("Calendar::Event").find_or_create_by!(name: "Shift") { |category| category.system = true }
      client = create(:client)
      employee = create(:employee, :employed)
      create(:clients_attendant, client: client, attendant: employee)
      service_type = ServiceType.find_by(slug: "regular") || create(:service_type, :system)
      earlier_event = create(
        :calendar_event,
        starts_at: Time.zone.local(2030, 1, 7, 8),
        ends_at: Time.zone.local(2030, 1, 7, 12),
      )
      later_event = create(
        :calendar_event,
        starts_at: Time.zone.local(2030, 1, 7, 12),
        ends_at: Time.zone.local(2030, 1, 7, 16),
      )
      earlier = create(:shift, employee: employee, calendar_event: earlier_event, service_type: service_type)
      later = create(:shift, employee: employee, calendar_event: later_event, service_type: service_type)
      create(:event_participant, calendar_event: earlier_event, participant: client)
      create(:event_participant, calendar_event: later_event, participant: client)

      get api_shift_combine_offers_url, params: { client_slug: client.slug }

      expect(response).to be_successful
      offers = response.parsed_body
      expect(offers.pluck("earlier_shift_id")).to eq([earlier.id])
      expect(offers.pluck("later_shift_id")).to eq([later.id])
    end
  end

  describe "POST /api/shift_combines" do
    it "combines abutting unapproved shifts" do
      Category.type("Calendar::Event").find_or_create_by!(name: "Shift") { |category| category.system = true }
      employee = create(:employee, :employed)
      client = create(:client)
      create(:clients_attendant, client: client, attendant: employee)
      service_type = ServiceType.find_by(slug: "regular") || create(:service_type, :system)
      earlier_event = create(
        :calendar_event,
        starts_at: Time.zone.local(2030, 1, 7, 8),
        ends_at: Time.zone.local(2030, 1, 7, 12),
      )
      later_event = create(
        :calendar_event,
        starts_at: Time.zone.local(2030, 1, 7, 12),
        ends_at: Time.zone.local(2030, 1, 7, 16),
      )
      earlier = create(:shift, employee: employee, calendar_event: earlier_event, service_type: service_type)
      later = create(:shift, employee: employee, calendar_event: later_event, service_type: service_type)
      create(:event_participant, calendar_event: earlier_event, participant: client)
      create(:event_participant, calendar_event: later_event, participant: client)

      post api_shift_combines_url, params: {
        earlier_shift_id: earlier.id,
        later_shift_id: later.id,
      }

      expect(response).to be_successful
      expect(earlier.calendar_event.reload.ends_at).to eq(later_event.ends_at)
      expect(Shift.exists?(later.id)).to be(false)
    end
  end
end
