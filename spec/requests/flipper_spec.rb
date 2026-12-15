require "rails_helper"
require_relative "../support/devise"

RSpec.describe "Flipper UI", type: :request do
  login_user(:admin)

  it "loads for an administrator" do
    get "/admin/flipper"
    follow_redirect! if response.redirect?

    expect(response).to be_successful
    expect(response.body).to include("Flipper")
  end
end
