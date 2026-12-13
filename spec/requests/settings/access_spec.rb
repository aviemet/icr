require "rails_helper"

RSpec.describe "Settings access tiers", type: :request do
  def sign_in_employee(grants: [])
    title = create(:job_title)
    grants.each { |action, resource_class| title.add_role(action, resource_class) }
    employee = create(:employee, :employed)
    employee.assign_job_title(title)
    employee.reload
    user = create(:user, person: employee.person)
    user.confirm
    sign_in user
    user
  end

  describe "settings manager" do
    it "reaches every section as admin" do
      sign_in create(:user, :admin)

      [
        settings_general_path,
        settings_calendar_path,
        settings_company_path,
        settings_company_incident_reports_path,
        settings_job_titles_path,
        settings_departments_path,
        settings_people_path,
        settings_payroll_schedule_path,
        settings_notifications_path,
        settings_security_audit_path,
        settings_security_authentication_path,
      ].each do |path|
        get path
        expect(response).to have_http_status(:ok), "expected #{path} to be ok, got #{response.status}"
      end
    end

    it "reaches Company, Job Titles, Departments, People and Security audit with a Setting index grant" do
      sign_in_employee(grants: [[:index, Setting]])

      [
        settings_general_path,
        settings_company_path,
        settings_company_incident_reports_path,
        settings_job_titles_path,
        settings_departments_path,
        settings_people_path,
        settings_security_audit_path,
      ].each do |path|
        get path
        expect(response).to have_http_status(:ok), "expected #{path} to be ok, got #{response.status}"
      end
    end

    it "keeps the two-factor requirement editable by admins only" do
      sign_in_employee(grants: [[:index, Setting]])

      patch settings_security_authentication_path, params: { settings: { two_factor_required: true } }

      expect(response).not_to be_successful
      expect(Setting.two_factor_required).to be(false)
    end
  end

  describe "user tier" do
    it "sends the landing to User Settings" do
      sign_in_employee

      get settings_path

      expect(response).to redirect_to(settings_user_appearance_path)
    end

    it "sends a settings manager landing to General" do
      sign_in_employee(grants: [[:index, Setting]])

      get settings_path

      expect(response).to redirect_to(settings_general_path)
    end

    it "opens User Settings" do
      sign_in_employee

      get settings_user_appearance_path

      expect(response).to have_http_status(:ok)
    end

    it "blocks section pages even with a grant on the section resource" do
      sign_in_employee(grants: [[:index, ServiceType], [:show, ServiceType], [:index, Requirement::Requirement]])

      [
        settings_general_path,
        settings_service_types_path,
        settings_requirements_path,
        settings_company_path,
        settings_company_incident_reports_path,
        settings_payroll_schedule_path,
      ].each do |path|
        get path
        expect(response).not_to have_http_status(:ok), "expected #{path} to be blocked"
      end
    end
  end
end
