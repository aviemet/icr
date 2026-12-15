require "rails_helper"

RSpec.describe "health", type: :request do
  it "loads the health check" do
    get rails_health_check_url

    expect(response).to be_successful
  end
end
