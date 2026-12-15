require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "households compliance form submissions", type: :request do
  login_user(:admin)

  let!(:template) { Compliance::HazardAssessmentSeed.ensure! }
  let!(:household) { create(:household) }
  let!(:client) { create(:client) }

  before do
    Flipper.enable(:compliance_forms)
    create(:households_client, household: household, client: client)
  end

  it "starts an inspection for the household and redirects to edit" do
    post household_compliance_form_submissions_url(household)

    submission = Compliance::FormSubmission.order(:created_at).last
    expect(submission.household).to eq(household)
    expect(submission.client).to eq(client)
    expect(submission.form_template).to eq(template)
    expect(response).to redirect_to(edit_compliance_form_submission_url(submission))
  end
end
