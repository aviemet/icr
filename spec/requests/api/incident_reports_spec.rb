require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "/api/options/incident_reports" do
  login_user(:admin)

  it "returns incident report options" do
    report = create(:incident_report)

    get api_incident_reports_options_url

    expect(response).to be_successful
    expect(response.parsed_body.pluck("id")).to include(report.id.to_s)
  end
end
