require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "/api/options/departments" do
  login_user(:admin)

  it "returns department options" do
    department = create(:department)

    get api_departments_options_url

    expect(response).to be_successful
    expect(response.parsed_body.pluck("id")).to include(department.id)
  end
end
