require "rails_helper"
require_relative "../support/devise"

RSpec.describe "/employees" do
  def valid_attributes
    {
      employee: {
        **attributes_for(:employee),
        person_attributes: attributes_for(:person)
      },
      login: { login_email: "new.hire@example.com" },
    }
  end

  def invalid_attributes
    {
      employee: { person_attributes: { first_name: nil, last_name: nil } }
    }
  end

  describe "GET /index" do
    login_user(:admin)

    it "renders a successful response" do
      employee = create(:employee, :employed)
      get employees_url
      expect(response).to have_http_status(:ok)
      expect_inertia.to render_component "Employees/Index"
      expect(inertia.props[:employees].first[:slug]).to eq(employee.slug)
    end

    it "defaults to employed employees and excludes applicants" do
      employed = create(:employee, :employed)
      create(:employee)
      create(:employee, :terminated)

      get employees_url

      expect(response).to have_http_status(:ok)
      slugs = inertia.props[:employees].pluck(:slug)
      expect(slugs).to eq([employed.slug])
      expect(inertia.props[:pagination][:count]).to eq(1)
      expect(inertia.props[:workforce_view]).to eq("employed")
      expect(inertia.props[:can_scope_employees]).to be(true)
    end

    it "returns terminated employees when workforce_view=terminated" do
      terminated = create(:employee, :terminated)
      create(:employee, :employed)

      get employees_url, params: { workforce_view: "terminated" }

      expect(response).to have_http_status(:ok)
      slugs = inertia.props[:employees].pluck(:slug)
      expect(slugs).to eq([terminated.slug])
      expect(inertia.props[:workforce_view]).to eq("terminated")
    end

    it "returns all statuses when workforce_view=all" do
      applicant = create(:employee)
      employed = create(:employee, :employed)

      get employees_url, params: { workforce_view: "all" }

      expect(response).to have_http_status(:ok)
      slugs = inertia.props[:employees].pluck(:slug)
      expect(slugs).to contain_exactly(applicant.slug, employed.slug)
      expect(inertia.props[:workforce_view]).to eq("all")
    end

    it "filters with advanced search by number" do
      matching = create(:employee, :employed, number: "EMP-100")
      create(:employee, :employed, number: "EMP-200")

      get employees_url, params: { adv: "true", number: "EMP-100" }

      expect(response).to have_http_status(:ok)
      expect_inertia.to render_component "Employees/Index"
      slugs = inertia.props[:employees].pluck(:slug)
      expect(slugs).to eq([matching.slug])
      expect(inertia.props[:pagination][:count]).to eq(1)
    end

    it "filters with advanced search by created_at after date" do
      matching = create(:employee, :employed, created_at: Time.zone.parse("2024-06-15"))
      create(:employee, :employed, created_at: Time.zone.parse("2024-01-01"))

      get employees_url, params: {
        adv: "true",
        created_at: { type: "after", start: "2024-06-01" }
      }

      expect(response).to have_http_status(:ok)
      slugs = inertia.props[:employees].pluck(:slug)
      expect(slugs).to eq([matching.slug])
    end

    it "filters by active_at date range" do
      matching = create(:employee, :employed, active_at: Date.new(2024, 3, 15))
      create(:employee, :employed, active_at: Date.new(2024, 1, 10))
      create(:employee, :employed, active_at: Date.new(2024, 7, 1))

      get employees_url, params: {
        adv: "true",
        active_at: { type: "range", start: "2024-03-01", end: "2024-03-31" }
      }

      expect(response).to have_http_status(:ok)
      slugs = inertia.props[:employees].pluck(:slug)
      expect(slugs).to eq([matching.slug])
      expect(inertia.props[:pagination][:count]).to eq(1)
    end

    it "filters by first_name" do
      matching = create(:employee, :employed, person: create(:person_with_contacts, first_name: "Ada"))
      create(:employee, :employed, person: create(:person_with_contacts, first_name: "Grace"))

      get employees_url, params: { adv: "true", first_name: "Ada" }

      expect(response).to have_http_status(:ok)
      slugs = inertia.props[:employees].pluck(:slug)
      expect(slugs).to eq([matching.slug])
      expect(inertia.props[:pagination][:count]).to eq(1)
    end

    it "filters by job_title text and job_titles[]" do
      attendant = create(:job_title, name: "Attendant")
      manager = create(:job_title, name: "Manager")
      matching = create(:employee, :employed, employment_job_title: attendant)
      create(:employee, :employed, employment_job_title: manager)

      get employees_url, params: { adv: "true", job_title: "Att", job_titles: ["Attendant"] }

      expect(response).to have_http_status(:ok)
      slugs = inertia.props[:employees].pluck(:slug)
      expect(slugs).to eq([matching.slug])
      expect(inertia.props[:pagination][:count]).to eq(1)
    end

    it "composes column filters with search and keeps pagination count lockstep" do
      matching = create(:employee, :employed, number: "EMP-100", person: create(:person_with_contacts, first_name: "Ada", last_name: "Lovelace"))
      create(:employee, :employed, number: "EMP-200", person: create(:person_with_contacts, first_name: "Ada", last_name: "Other"))

      get employees_url, params: { adv: "true", search: "Lovelace", first_name: "Ada" }

      expect(response).to have_http_status(:ok)
      slugs = inertia.props[:employees].pluck(:slug)
      expect(slugs).to eq([matching.slug])
      expect(inertia.props[:pagination][:count]).to eq(1)
    end

    it "serializes roster fields for the employees table" do
      bare = create(:employee, :employed)
      person = create(:person_with_contacts, first_name: "Ada", last_name: "Lovelace")
      create(:user, email: "ada.roster@example.com", person: person)
      department = create(:department, name: "Care Department")
      attendant = create(:job_title, name: "Attendant", department: department)
      employee = create(:employee, :employed, person: person, employment_job_title: attendant)
      manager = create(
        :employee,
        :employed,
        person: create(:person_with_contacts, first_name: "Grace", last_name: "Hopper"),
      )
      create(:employees_manager, employee: employee, manager: manager, primary: true, starts_at: 1.day.ago)
      contact = person.contact
      create(:phone, contact: contact, number: "1111111111")
      mobile = create(:phone, contact: contact, number: "2222222222")
      contact.update!(primary_phone: mobile)
      create(:email, contact: contact, email: "home@example.com")
      create(:email, contact: contact, email: "work@example.com")
      contact.update!(primary_email: contact.emails.find_by!(email: "work@example.com"))
      create(:address, contact: contact, city: "Berkeley", region: "CA")
      create(:address, contact: contact, city: "Oakland", region: "CA")
      contact.update!(primary_address: contact.addresses.find_by!(city: "Oakland"))

      get employees_url

      rows = inertia.props[:employees]
      bare_row = rows.find { |entry| entry[:id] == bare.id }
      row = rows.find { |entry| entry[:id] == employee.id }

      expect(bare_row[:phone_number]).to be_nil
      expect(bare_row[:email_address]).to be_nil
      expect(bare_row[:city]).to be_nil
      expect(bare_row[:manager_name]).to be_nil
      expect(bare_row[:login_email]).to be_nil
      expect(row[:phone_number]).to eq("2222222222")
      expect(row[:email_address]).to eq("work@example.com")
      expect(row[:city]).to eq("Oakland, CA")
      expect(row[:manager_name]).to eq("Grace Hopper")
      expect(row[:login_email]).to eq("ada.roster@example.com")
      expect(row[:job_title][:department][:name]).to eq("Care Department")
      expect(row).not_to have_key(:color_mappings)
      expect(row).not_to have_key(:resume)
      expect(row[:person]).to include(:login_enabled, :invitation_pending)
      expect(row[:person]).not_to have_key(:agency_role)
    end

    it "sorts by job title, department, and login email" do
      alpha_department = create(:department, name: "Alpha Department")
      zeta_department = create(:department, name: "Zeta Department")
      alpha_title = create(:job_title, name: "Alpha Role", department: alpha_department)
      zeta_title = create(:job_title, name: "Zeta Role", department: zeta_department)
      alpha_person = create(:user, email: "alpha.sort@example.com").person
      zeta_person = create(:user, email: "zeta.sort@example.com").person
      alpha = create(:employee, :employed, person: alpha_person, employment_job_title: alpha_title)
      zeta = create(:employee, :employed, person: zeta_person, employment_job_title: zeta_title)

      get employees_url, params: { sort: "job_titles.name", direction: "asc" }
      expect(inertia.props[:employees].pluck(:slug)).to eq([alpha.slug, zeta.slug])

      get employees_url, params: { sort: "departments.name", direction: "asc" }
      expect(inertia.props[:employees].pluck(:slug)).to eq([alpha.slug, zeta.slug])

      get employees_url, params: { sort: "users.email", direction: "asc" }
      expect(inertia.props[:employees].pluck(:slug)).to eq([alpha.slug, zeta.slug])
    end

    it "filters by overtime policy and keeps pagination count lockstep" do
      matching = create(:employee, :employed, overtime_policy: :personal_attendant)
      create(:employee, :employed, overtime_policy: :standard)

      get employees_url, params: { adv: "true", overtime_policy: ["personal_attendant"] }

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:employees].pluck(:slug)).to eq([matching.slug])
      expect(inertia.props[:pagination][:count]).to eq(1)
    end

    it "filters by login email and keeps pagination count lockstep" do
      matching = create(:employee, :employed, person: create(:user, email: "filter.login@example.com").person)
      create(:employee, :employed)

      get employees_url, params: { adv: "true", login_email: "filter.login" }

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:employees].pluck(:slug)).to eq([matching.slug])
      expect(inertia.props[:pagination][:count]).to eq(1)
    end

    it "filters by eligible for rehire and keeps pagination count lockstep" do
      matching = create(:employee, :employed)
      matching.update!(eligible_for_hire: false)
      create(:employee, :employed)

      get employees_url, params: { adv: "true", eligible_for_hire: "false" }

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:employees].pluck(:slug)).to eq([matching.slug])
      expect(inertia.props[:pagination][:count]).to eq(1)
    end

    it "searches by middle name" do
      matching = create(:employee, :employed, person: create(:person_with_contacts, middle_name: "Zephyrina"))
      create(:employee, :employed, person: create(:person_with_contacts, middle_name: "Quentin"))

      get employees_url, params: { search: "Zephyrina" }

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:employees].pluck(:slug)).to eq([matching.slug])
      expect(inertia.props[:pagination][:count]).to eq(1)
    end

    it "searches by login email" do
      matching = create(:employee, :employed, person: create(:user, email: "roster.search@example.com").person)
      create(:employee, :employed)

      get employees_url, params: { search: "roster.search@example.com" }

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:employees].pluck(:slug)).to eq([matching.slug])
      expect(inertia.props[:pagination][:count]).to eq(1)
    end

    it "includes ordered distinct job_title_options" do
      create(:job_title, name: "Zebra Role")
      create(:job_title, name: "Aardvark Role")

      get employees_url

      expect(response).to have_http_status(:ok)
      options = inertia.props[:job_title_options]
      expect(options).to include("Aardvark Role", "Zebra Role")
      expect(options).to eq(options.sort)
    end
  end

  describe "GET /show" do
    login_user(:admin)

    it "renders a successful response" do
      employee = create(:employee, :employed)
      get employee_url(employee)
      expect(response).to have_http_status(:ok)
      expect_inertia.to render_component "Employees/Show"
      expect(inertia.props[:employee][:slug]).to eq(employee.slug)
      expect(inertia.props[:can_invite_login]).to be(true)
    end

    it "sets can_invite_login to false for non-admin users" do
      employee = create(:employee, :employed)
      viewer = create(:user, person: employee.person)
      sign_in viewer

      get employee_url(employee)

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:can_invite_login]).to be(false)
    end

    it "redirects pipeline employees to the applicants show" do
      employee = create(:employee)

      get employee_url(employee)

      expect(response).to redirect_to(applicant_url(employee))
    end

    it "ships overview props in lockstep for related collections" do
      employee = create(:employee, :employed)
      emergency_contact = create(:employee_emergency_contact, employee: employee)
      credential = create(:employee_credential, employee: employee, expires_on: 10.days.from_now)
      clearance = create(:employee_clearance, employee: employee, expires_on: 10.days.from_now)
      manager = create(:employee, :employed)
      create(:employees_manager, employee: employee, manager: manager, primary: true)
      client = create(:client)
      create(:clients_attendant, attendant: employee, client: client)
      training = create(:training)
      available_training = create(:training, name: "Available Course")
      create(:employees_training, employee: employee, training: training, completed_at: nil, due_on: 3.days.from_now.to_date)

      get employee_url(employee)

      expect(response).to have_http_status(:ok)
      props = inertia.props[:employee]
      expect(props[:emergency_contacts].pluck(:id)).to eq([emergency_contact.id])
      expect(props[:credentials].pluck(:id)).to eq([credential.id])
      expect(props[:clearances].pluck(:id)).to eq([clearance.id])
      expect(props[:attended_clients].pluck(:id)).to eq([client.id])
      expect(props[:attended_clients].map { |row| row.dig(:person, :name) }).to eq([client.person.name])
      expect(props[:employees_trainings].pluck(:training_id)).to eq([training.id])
      expect(props[:emergency_contacts_count]).to eq(1)
      expect(props[:expiring_credentials_count]).to eq(1)
      expect(props[:expiring_clearances_count]).to eq(1)
      expect(props[:incomplete_trainings_count]).to eq(1)
      expect(props[:assigned_clients_count]).to eq(1)
      expect(props[:primary_manager][:id]).to eq(manager.id)
      expect(inertia.props[:can_complete_trainings]).to be(true)
      expect(inertia.props[:training_options].pluck(:id)).to include(available_training.id)
      expect(inertia.props[:training_options].pluck(:id)).not_to include(training.id)
    end

    it "ships only the shown employee's time off requests with view and action flags for an admin" do
      employee = create(:employee, :employed)
      request = create(:time_off_request, employee: employee)
      create(:time_off_request, employee: create(:employee, :employed))

      get employee_url(employee)

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:can_view_time_off]).to be(true)
      expect(inertia.props[:time_off_requests].pluck(:id)).to eq([request.id])
      expect(inertia.props[:can_approve_time_off]).to be(true)
      expect(inertia.props[:can_record_time_off]).to be(true)
      expect(inertia.props[:can_create_time_off]).to be(false)
    end

    it "ships the primary manager the shown employee's time off with approve and record flags" do
      job_title = create(:job_title)
      job_title.add_role(:approve, TimeOff::Request)
      job_title.add_role(:create, TimeOff::Request)
      job_title.add_role(:show, TimeOff::Request)
      manager = create(:employee, :employed)
      manager.assign_job_title(job_title)
      employee = create(:employee, :employed)
      create(:employees_manager, employee: employee, manager: manager, primary: true)
      request = create(:time_off_request, employee: employee)
      sign_in create(:user, person: manager.person)

      get employee_url(employee)

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:can_view_time_off]).to be(true)
      expect(inertia.props[:time_off_requests].pluck(:id)).to eq([request.id])
      expect(inertia.props[:can_approve_time_off]).to be(true)
      expect(inertia.props[:can_record_time_off]).to be(true)
      expect(inertia.props[:can_create_time_off]).to be(false)
    end

    it "hides time off from an unrelated employee viewer" do
      job_title = create(:job_title)
      job_title.add_role(:index, Employee)
      job_title.add_role(:show, Employee)
      viewer = create(:employee, :employed)
      viewer.assign_job_title(job_title)
      employee = create(:employee, :employed)
      create(:time_off_request, employee: employee)
      sign_in create(:user, person: viewer.person)

      get employee_url(employee)

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:can_view_time_off]).to be(false)
      expect(inertia.props[:time_off_requests]).to eq([])
    end

    it "ships requirement fulfillments in lockstep with applicable requirements" do
      job_title = create(:job_title)
      employee = create(:employee, :employed)
      employee.assign_job_title(job_title)
      other_title = create(:job_title)
      training = create(:training, name: "Orientation")
      company_requirement = create(:requirement, name: "Company Onboarding")
      create(:requirement_item, requirement: company_requirement, fulfillable: training)
      matching_requirement = create(:requirement, :for_job_title, name: "Title Requirement", scope: job_title)
      create(:requirement_item, requirement: matching_requirement, fulfillable: training)
      other_requirement = create(:requirement, :for_job_title, name: "Other Title", scope: other_title)
      create(:requirement_item, requirement: other_requirement, fulfillable: training)
      create(:employees_training, :completed, employee: employee, training: training)

      get employee_url(employee)

      fulfillments = inertia.props[:requirement_fulfillments]
      requirement_ids = fulfillments[:requirements].pluck(:requirement_id)
      expect(requirement_ids).to contain_exactly(company_requirement.id, matching_requirement.id)
      expect(fulfillments[:total_count]).to eq(requirement_ids.size)
      expect(fulfillments[:met_count] + fulfillments[:unmet_count]).to eq(fulfillments[:total_count])
      expect(fulfillments[:met_count]).to eq(2)
      expect(fulfillments[:unmet_count]).to eq(0)
    end
  end

  describe "GET /status" do
    login_user(:admin)

    it "renders the status page for workforce employees" do
      employee = create(:employee, :employed)
      get status_employee_url(employee)
      expect(response).to have_http_status(:ok)
      expect_inertia.to render_component "Employees/Status"
      expect(inertia.props[:employee][:slug]).to eq(employee.slug)
    end

    it "redirects pipeline employees to the applicants hiring tab" do
      employee = create(:employee)
      get status_employee_url(employee)
      expect(response).to redirect_to(applicant_url(employee, tab: "hiring"))
    end
  end

  describe "PUT /status" do
    login_user(:admin)

    it "employs an applicant by accepting an open offer" do
      employee = create(:employee)
      offer = create(:employee_offer, :extended, employee: employee, proposed_start_on: Date.current)

      put employee_offer_url(employee, offer), params: {
        offer: { status: "accepted" },
      }

      expect(response).to redirect_to(employee_url(employee, tab: "hiring"))
      expect(employee.reload).to be_employed
      expect(employee.active_at).to eq(Date.current)
      expect(offer.reload).to be_accepted
    end

    it "blocks offer acceptance when employment requirements are unmet" do
      job_title = create(:job_title)
      employee = create(:employee, desired_job_title: job_title)
      offer = create(:employee_offer, :extended, employee: employee, job_title: job_title)
      requirement = create(:requirement, :employment, :for_job_title, scope: job_title, name: "Driver License")
      create(:requirement_item, :credential, requirement: requirement, credential_type: :drivers_license)

      put employee_offer_url(employee, offer), params: {
        offer: { status: "accepted" },
      }

      expect(response).to redirect_to(employee_url(employee, tab: "hiring"))
      expect(session[:inertia_errors][:base].join).to include("Driver License")
      expect(employee.reload).to be_applicant
      expect(offer.reload).to be_extended
    end

    it "accepts an offer when employment requirements are met" do
      job_title = create(:job_title)
      employee = create(:employee, desired_job_title: job_title)
      offer = create(:employee_offer, :extended, employee: employee, job_title: job_title)
      requirement = create(:requirement, :employment, :for_job_title, scope: job_title, name: "Driver License")
      create(:requirement_item, :credential, requirement: requirement, credential_type: :drivers_license)
      create(:employee_credential, employee: employee, credential_type: :drivers_license, expires_on: 1.year.from_now)

      put employee_offer_url(employee, offer), params: {
        offer: { status: "accepted" },
      }

      expect(response).to redirect_to(employee_url(employee, tab: "hiring"))
      expect(employee.reload).to be_employed
      expect(offer.reload).to be_accepted
    end

    it "closes an application with a reason" do
      employee = create(:employee)
      put status_employee_url(employee), params: {
        employee: { event: "close_application", close_reason: "Role filled" }
      }
      expect(response).to redirect_to(applicant_url(employee))
      employee.reload
      expect(employee).to be_applicant
      expect(employee.application_closed?).to be(true)
      expect(employee.current_application_outcome.reason).to eq("Role filled")
      expect(employee.eligible_for_hire).to be(true)
    end

    it "rejects closing an application without a reason" do
      employee = create(:employee)
      put status_employee_url(employee), params: {
        employee: { event: "close_application", close_reason: "" }
      }
      expect(response).to redirect_to(applicant_url(employee, tab: "hiring"))
      expect(employee.reload.application_closed?).to be(false)
    end

    it "terminates employment via AASM" do
      employee = create(:employee, :employed)
      put status_employee_url(employee), params: {
        employee: {
          event: "terminate",
          inactive_at: Date.current,
          termination_reason: "Performance",
          eligible_for_hire: false,
          terminate_immediately: true,
        }
      }
      expect(response).to redirect_to(employee_url(employee))
      expect(employee.reload).to be_terminated
      expect(employee.termination_reason).to eq("Performance")
      expect(employee.eligible_for_hire).to be(false)
    end

    it "schedules a future termination" do
      employee = create(:employee, :employed)
      put status_employee_url(employee), params: {
        employee: {
          event: "terminate",
          inactive_at: Date.current + 5.days,
          termination_reason: "Relocation",
          eligible_for_hire: true,
          terminate_immediately: false,
        }
      }
      expect(response).to redirect_to(employee_url(employee))
      employee.reload
      expect(employee).to be_employed
      expect(employee).to be_pending_termination
      expect(employee.termination_reason).to eq("Relocation")
    end

    it "cancels a pending termination" do
      employee = create(:employee, :employed)
      Employee::Offboard.call(
        employee: employee,
        attrs: { inactive_at: Date.current + 5.days, termination_reason: "Leaving" },
      )

      delete pending_termination_employee_url(employee)
      expect(response).to redirect_to(root_path)
      employee.reload
      expect(employee.inactive_at).to be_nil
      expect(employee).to be_employed
    end

    it "accepts an offer via AASM" do
      employee = create(:employee, :offered)
      put status_employee_url(employee), params: {
        employee: { event: "accept_offer", active_at: Date.current }
      }
      expect(response).to redirect_to(employee_url(employee))
      expect(employee.reload).to be_employed
    end

    it "closes an offered application and withdraws the open offer" do
      employee = create(:employee, :offered)
      put status_employee_url(employee), params: {
        employee: { event: "close_application", close_reason: "Took another job" }
      }
      expect(response).to redirect_to(applicant_url(employee))
      employee.reload
      expect(employee).to be_applicant
      expect(employee.application_closed?).to be(true)
      expect(employee.offers.open).to be_empty
    end

    it "reconsiders a closed application" do
      employee = create(:employee, :application_closed)
      put status_employee_url(employee), params: {
        employee: { event: "reconsider" }
      }
      expect(response).to redirect_to(applicant_url(employee))
      employee.reload
      expect(employee).to be_applicant
      expect(employee.application_closed?).to be(false)
    end

    it "keeps a do-not-hire former employee from being reconsidered" do
      employee = create(:employee, :terminated)
      employee.update!(eligible_for_hire: false, ineligibility_reason: "NCNS")
      put status_employee_url(employee), params: {
        employee: { event: "reconsider" }
      }
      expect(response).to redirect_to(status_employee_url(employee))
      employee.reload
      expect(employee).to be_terminated
      expect(employee.eligible_for_hire).to be(false)
    end
  end

  describe "GET /new" do
    login_user(:admin)

    it "renders a successful response" do
      get new_employee_url
      expect(response).to have_http_status(:ok)
      expect_inertia.to render_component "Employees/New"
      expect(inertia.props[:employee][:status]).to eq("employed")
    end

    it "defaults status from the status query parameter" do
      get new_employee_url(status: "applicant")
      expect(response).to have_http_status(:ok)
      expect(inertia.props[:employee][:status]).to eq("applicant")

      get new_employee_url(status: "employed")
      expect(response).to have_http_status(:ok)
      expect(inertia.props[:employee][:status]).to eq("employed")
    end
  end

  describe "GET /edit" do
    login_user(:admin)

    it "renders a successful response" do
      employee = create(:employee)
      get edit_employee_url(employee)
      expect(response).to have_http_status(:ok)
      expect_inertia.to render_component "Employees/Edit"
      expect(inertia.props[:employee][:slug]).to eq(employee.slug)
    end
  end

  describe "GET /schedule" do
    login_user(:admin)

    it "renders a successful response" do
      employee = create(:employee)

      get schedule_employee_url(employee)

      expect(response).to be_successful
      expect_inertia.to render_component "Employees/Schedule"
      expect(inertia.props[:employee][:slug]).to eq(employee.slug)
      expect(inertia.props[:employee][:name]).to eq(employee.name)
      expect(inertia.props[:employee][:full_name]).to eq(employee.full_name)
      expect(inertia.props[:employee]).not_to have_key(:credentials)
    end
  end

  describe "POST /create" do
    login_user(:admin)

    context "with valid parameters" do
      it "creates a new Employee" do
        expect {
          post employees_url, params: valid_attributes
        }.to change(Employee, :count).by(1)
      end

      it "redirects to the created employee" do
        post employees_url, params: valid_attributes
        expect(response).to redirect_to(applicant_url(Employee.last))
      end

      it "provisions a pending login invitation and stores the login email on the person contact for employed hires" do
        attrs = valid_attributes.deep_dup
        attrs[:employee][:status] = "employed"

        expect {
          post employees_url, params: attrs
        }.to change(User, :count).by(1)
          .and change { ActionMailer::Base.deliveries.count }.by(1)

        person = Employee.last.person
        expect(person.user).to be_invitation_pending
        expect(person.user.email).to eq("new.hire@example.com")
        expect(person.contact.emails.pluck(:email)).to eq(["new.hire@example.com"])
      end

      it "creates an applicant without a start date or user login" do
        attrs = valid_attributes.deep_dup
        attrs[:employee][:status] = "applicant"
        attrs[:employee].delete(:active_at)
        attrs.delete(:login)

        user_count = User.count

        expect {
          post employees_url, params: attrs
        }.to change(Employee, :count).by(1)

        expect(User.count).to eq(user_count)

        expect(Employee.last).to be_applicant
        expect(Employee.last.active_at).to be_nil
        expect(Employee.last.person.user).to be_nil
      end

      it "assigns a job title from job_title_id" do
        job_title = create(:job_title)
        attrs = valid_attributes
        attrs[:employee][:status] = "employed"
        attrs[:employee][:active_at] = Date.current
        attrs[:employee][:job_title_id] = job_title.id

        expect {
          post employees_url, params: attrs
        }.to change(Employee::EmployeesJobTitle, :count).by(1)

        employee = Employee.last
        expect(employee.job_title).to eq(job_title)
      end

      it "attaches a cover letter and stores hiring notes" do
        cover_letter = fixture_file_upload(
          Rails.root.join("spec/fixtures/files/sample.pdf"),
          "application/pdf",
        )
        attrs = valid_attributes
        attrs[:employee][:status] = "applicant"
        attrs[:employee].delete(:active_at)
        attrs[:employee][:hiring_notes] = "<p>Strong references</p>"
        attrs[:employee][:cover_letter] = cover_letter

        expect {
          post employees_url, params: attrs
        }.to change(Employee, :count).by(1)

        employee = Employee.last
        expect(employee.cover_letter).to be_attached
        expect(employee.cover_letter.filename.to_s).to eq("sample.pdf")
        expect(employee.hiring_notes).to eq("<p>Strong references</p>")
      end
    end

    context "with invalid parameters" do
      it "does not create a new Employee" do
        expect {
          post employees_url, params: invalid_attributes
        }.not_to change(Employee, :count)
      end

      it "redirects back to the new employee page" do
        post employees_url, params: invalid_attributes
        expect(response).to redirect_to(new_employee_url(status: "applicant"))
      end
    end

    context "without a login email for an employed hire" do
      it "creates the employee and person without creating a user" do
        attrs = valid_attributes.deep_dup
        attrs[:employee][:status] = "employed"
        attrs[:login] = { login_email: "" }

        expect {
          post employees_url, params: attrs
        }.to change(Employee, :count).by(1)
          .and change(Person, :count).by(1)
          .and not_change(User, :count)

        created = Employee.order(:created_at).last
        expect(created).to be_employed
        expect(created.person.user).to be_nil
        expect(response).to redirect_to(employee_url(created))
      end
    end
  end

  describe "PATCH /update" do
    login_user(:admin)

    context "with valid parameters" do
      it "updates the requested employee" do
        employee = create(:employee)
        patch employee_url(employee), params: { employee: { number: "CHANGED" } }
        employee.reload
        expect(employee.number).to eq("CHANGED")
      end

      it "redirects to the employee profile tab" do
        employee = create(:employee)
        patch employee_url(employee), params: { employee: { number: "CHANGED" } }
        employee.reload
        expect(response).to redirect_to(applicant_url(employee, tab: "profile"))
      end

      it "persists color and preferred language" do
        employee = create(:employee)
        patch employee_url(employee), params: {
          employee: { color: "#112233", preferred_language: "Spanish" }
        }
        employee.reload
        expect(employee.color).to eq("#112233")
        expect(employee.preferred_language).to eq("Spanish")
      end

      it "keeps omitted profile fields when a band update omits them" do
        employee = create(:employee, :employed, number: "EMP-KEEP", color: "#112233")
        job_title = create(:job_title)
        employee.assign_job_title(job_title)
        original_last_name = employee.person.last_name

        patch employee_url(employee), params: {
          tab: "profile",
          employee: {
            number: "EMP-KEEP",
            person_attributes: {
              id: employee.person.id,
              first_name: "Ada",
            },
          },
        }

        employee.reload
        expect(employee.person.first_name).to eq("Ada")
        expect(employee.person.last_name).to eq(original_last_name)
        expect(employee.color).to eq("#112233")
        expect(employee.job_title).to eq(job_title)
        expect(employee.number).to eq("EMP-KEEP")
        expect(response).to redirect_to(employee_url(employee, tab: "profile"))
      end
    end

    context "with invalid parameters" do
      it "redirects back to the edit employee page" do
        employee = create(:employee)
        patch employee_url(employee), params: invalid_attributes
        expect(response).to redirect_to(edit_employee_url(employee))
      end
    end
  end

  describe "DELETE /destroy" do
    login_user(:admin)

    it "destroys the requested employee" do
      employee = create(:employee)
      expect {
        delete employee_url(employee)
      }.to change(Employee, :count).by(-1)
    end

    it "redirects to the employees list" do
      employee = create(:employee)
      delete employee_url(employee)
      expect(response).to redirect_to(employees_url)
    end
  end
end
