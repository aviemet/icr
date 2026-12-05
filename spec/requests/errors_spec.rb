require "rails_helper"

RSpec.describe "Errors", type: :request do
  login_user(:admin)

  it "renders the error page" do
    get "/error/404"

    expect(response).to have_http_status(:not_found)
    expect_inertia.to render_component "Errors/Show"
  end
end
