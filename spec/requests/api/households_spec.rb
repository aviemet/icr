require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Api::Households", type: :request do
  login_user(:admin)

  describe "GET /api/households/:slug/schedule/coverage" do
    it "returns coverage rows for household members" do
      household = create(:household)
      client = create(:client)
      create(:households_client, household: household, client: client)

      get api_household_schedule_coverage_url(household.slug)

      expect(response).to be_successful
      json = response.parsed_body
      expect(json).to be_an(Array)
      expect(json.pluck("client_id")).to eq([client.id])
    end
  end
end
