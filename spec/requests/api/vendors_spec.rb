require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "/api/options/vendors" do
  login_user(:admin)

  it "returns vendor options" do
    Flipper.enable(:vendors)
    vendor = create(:vendor)

    get api_vendors_options_url

    expect(response).to be_successful
    expect(response.parsed_body.pluck("id")).to include(vendor.id)
  end
end
