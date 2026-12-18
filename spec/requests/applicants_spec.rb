require "rails_helper"
require_relative "../support/devise"

RSpec.describe "/employees/applicants" do
  describe "GET /index" do
    login_user(:admin)

    it "renders open hiring applicants and excludes workforce" do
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

    it "filters by closed hiring state" do
      closed = create(:employee, :application_closed)
      create(:employee)

      get applicants_url, params: { adv: "true", hiring_states: ["closed"] }

      expect(response).to have_http_status(:ok)
      slugs = inertia.props[:employees].pluck(:slug)
      expect(slugs).to eq([closed.slug])
      expect(inertia.props[:employees].first[:hiring_state]).to eq("closed")
    end

    it "combines open and closed hiring states" do
      open = create(:employee)
      closed = create(:employee, :application_closed)
      create(:employee, :offered)

      get applicants_url, params: { adv: "true", hiring_states: ["open", "closed"] }

      expect(response).to have_http_status(:ok)
      slugs = inertia.props[:employees].pluck(:slug)
      expect(slugs).to contain_exactly(open.slug, closed.slug)
      expect(inertia.props[:pagination][:count]).to eq(2)
    end
  end

  describe "GET /show" do
    login_user(:admin)

    it "renders the applicants show for pipeline employees" do
      employee = create(:employee)
      reference = create(:employee_reference, employee: employee)

      get applicant_url(employee)

      expect(response).to have_http_status(:ok)
      expect_inertia.to render_component "Applicants/Show"
      expect(inertia.props[:employee][:slug]).to eq(employee.slug)
      expect(inertia.props[:employee][:hiring_state]).to eq("open")
      expect(inertia.props[:employee][:references].pluck(:id)).to eq([reference.id])
      expect(inertia.props[:employee]).not_to have_key(:emergency_contacts)
    end

    it "redirects the status page to hiring" do
      employee = create(:employee)

      get status_applicant_url(employee)

      expect(response).to redirect_to(applicant_url(employee, tab: "hiring"))
    end

    it "redirects workforce employees to the employees show" do
      employee = create(:employee, :employed)

      get applicant_url(employee)

      expect(response).to redirect_to(employee_url(employee))
    end
  end

  describe "PUT /status" do
    login_user(:admin)

    it "closes the application with a reason and leaves hire eligibility alone" do
      employee = create(:employee)

      put status_applicant_url(employee), params: {
        employee: {
          event: "close_application",
          close_reason: "Failed references",
        },
      }

      expect(response).to redirect_to(applicant_url(employee))
      employee.reload
      expect(employee).to be_applicant
      expect(employee.application_closed?).to be(true)
      expect(employee.current_application_outcome.reason).to eq("Failed references")
      expect(employee.eligible_for_hire).to be(true)
      expect(employee.ineligibility_reason).to be_nil
    end
  end
end
