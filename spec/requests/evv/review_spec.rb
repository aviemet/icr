require "rails_helper"

RSpec.describe "Evv::Review" do
  before { Flipper.enable(:evv_clock) }

  it "renders the review queue for a facilitator" do
    facilitator = create(:employee, :employed)
    create(:clients_manager, manager: facilitator, client: create(:client), starts_at: 1.year.ago)

    sign_in create(:user, person: facilitator.person)
    get evv_review_path

    expect(response).to have_http_status(:success)
    expect_inertia.to render_component "Evv/Review"
  end

  it "keeps an attendant out of the review queue" do
    attendant = create(:employee, :employed)

    sign_in create(:user, person: attendant.person)
    get evv_review_path

    expect(response).to have_http_status(:redirect)
  end
end
