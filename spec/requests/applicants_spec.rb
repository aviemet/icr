require "rails_helper"
require_relative "../support/devise"

RSpec.describe "/employees/applicants" do
  describe "GET /index" do
    login_user(:admin)

    it "renders pipeline employees and excludes workforce" do
      applicant = create(:employee)
      offered = create(:employee, :offered)
      create(:employee, :employed)
      create(:employee, :terminated)

      get applicants_url

      expect(response).to have_http_status(:ok)
      expect_inertia.to render_component "Applicants/Index"
      slugs = inertia.props[:employees].pluck(:slug)
      expect(slugs).to contain_exactly(applicant.slug, offered.slug)
      expect(inertia.props[:pagination][:count]).to eq(2)
    end

    it "filters by declined status" do
      declined = create(:employee, :declined)
      create(:employee)

      get applicants_url, params: { adv: "true", statuses: ["declined"] }

      expect(response).to have_http_status(:ok)
      slugs = inertia.props[:employees].pluck(:slug)
      expect(slugs).to eq([declined.slug])
    end

    it "includes withdrawn when filtered" do
      withdrawn = create(:employee, :withdrawn)
      create(:employee)

      get applicants_url, params: { adv: "true", statuses: ["withdrawn"] }

      expect(response).to have_http_status(:ok)
      slugs = inertia.props[:employees].pluck(:slug)
      expect(slugs).to eq([withdrawn.slug])
    end
  end

  describe "GET /show" do
    login_user(:admin)

    it "renders the applicants show for pipeline employees" do
      stage = create(:employee_pipeline_stage)
      employee = create(:employee, pipeline_stage: stage)

      get applicant_url(employee)

      expect(response).to have_http_status(:ok)
      expect_inertia.to render_component "Applicants/Show"
      expect(inertia.props[:employee][:slug]).to eq(employee.slug)
      expect(inertia.props[:employee][:pipeline_stage][:id]).to eq(stage.id)
      expect(inertia.props[:pipeline_stage_options].pluck(:id)).to include(stage.id)
    end

    it "redirects workforce employees to the employees show" do
      employee = create(:employee, :employed)

      get applicant_url(employee)

      expect(response).to redirect_to(employee_url(employee))
    end
  end

  describe "PUT /status" do
    login_user(:admin)

    it "sets eligible_for_hire when declining an application" do
      employee = create(:employee)

      put status_applicant_url(employee), params: {
        employee: {
          event: "decline_application",
          ineligibility_reason: "Failed references",
          eligible_for_hire: false,
        },
      }

      expect(response).to redirect_to(applicant_url(employee))
      employee.reload
      expect(employee).to be_declined
      expect(employee.eligible_for_hire).to be(false)
      expect(employee.ineligibility_reason).to eq("Failed references")
    end
  end
end
