require "rails_helper"
require_relative "../support/devise"

RSpec.describe "/clients" do
  include_context "with frozen time"

  def valid_attributes
    {
      client: {
        **attributes_for(:client),
        regional_center_id: create(:regional_center).id,
        person_attributes: attributes_for(:person),
      },
      login: { login_email: "new.client@example.com" },
    }
  end

  def invalid_attributes
    {
      client: { person_id: nil }
    }
  end

  describe "GET /index" do
    login_user(:admin)

    before do
      @user.update!(user_preferences: { "clients_caseload_only" => false })
    end

    it "lists all clients" do
      clients = create_list(:client, 2)

      get clients_url

      expect(response).to have_http_status(:ok)
      expect_inertia.to render_component "Clients/Index"
      expect(response.body).to include(CGI.escapeHTML(clients[0].person.first_name), CGI.escapeHTML(clients[1].person.first_name))
    end

    it "serializes roster fields for the clients table" do
      bare = create(:client, inactive_at: Date.current)
      leaving = create(:client, inactive_at: Date.tomorrow)
      client = create(:client, :with_profile)
      manager = create(:clients_manager, client: client, starts_at: 1.day.ago).manager
      contact = client.person.contact
      create(:phone, contact: contact, number: "1111111111")
      mobile = create(:phone, contact: contact, number: "2222222222")
      contact.update!(primary_phone: mobile)
      create(:email, contact: contact, email: "home@example.com")
      create(:email, contact: contact, email: "work@example.com")
      contact.update!(primary_email: contact.emails.find_by!(email: "work@example.com"))
      create(:address, contact: contact, city: "Berkeley", region: "CA")
      create(:address, contact: contact, city: "Oakland", region: "CA")
      contact.update!(primary_address: contact.addresses.find_by!(city: "Oakland"))

      get clients_url

      rows = inertia.props[:clients]
      bare_row = rows.find { |entry| entry[:id] == bare.id }
      leaving_row = rows.find { |entry| entry[:id] == leaving.id }
      row = rows.find { |entry| entry[:id] == client.id }

      expect(bare_row[:status]).to eq("inactive")
      expect(bare_row[:facilitator_name]).to be_nil
      expect(bare_row[:phone_number]).to be_nil
      expect(bare_row[:email_address]).to be_nil
      expect(bare_row[:city]).to be_nil
      expect(leaving_row[:status]).to eq("active")
      expect(row[:status]).to eq("active")
      expect(row[:facilitator_name]).to eq(manager.person.name)
      expect(row[:phone_number]).to eq("2222222222")
      expect(row[:email_address]).to eq("work@example.com")
      expect(row[:city]).to eq("Oakland, CA")
    end

    it "serializes household as slug and name without nested clients" do
      household = create(:household, name: "Shared Home")
      member = create(:client)
      roommate = create(:client)
      create(:households_client, household: household, client: member)
      create(:households_client, household: household, client: roommate)

      get clients_url

      row = inertia.props[:clients].find { |entry| entry[:id] == member.id }

      expect(row[:household]).to include(slug: household.slug, name: "Shared Home")
      expect(row[:household]).not_to have_key(:clients)
      expect(row[:person]).not_to have_key(:agency_role)
      expect(row[:person]).not_to have_key(:login_enabled)
      expect(row).not_to have_key(:color_mappings)
      expect(row).not_to have_key(:regional_center)
    end

    context "with search params" do
      it "lists only clients matching search params" do
        clients = create_list(:client, 2)

        get clients_url, params: { search: clients[0].person.first_name.downcase }

        expect(response).to have_http_status(:ok)
        expect_inertia.to render_component "Clients/Index"
        expect(response.body).to include(CGI.escapeHTML(clients[0].person.first_name))
        expect(response.body).not_to include(CGI.escapeHTML(clients[1].person.first_name))
      end
    end
  end

  describe "GET /index caseload" do
    def named_client(last_name:, first_name:)
      client = create(:client)
      client.person.update!(last_name: last_name, first_name: first_name)
      client
    end

    def sign_in_with_title(slug)
      title = Employee::JobTitle.find_by!(slug: slug)
      user = create(:user, :with_role, role: :employee)
      employee = create(:employee, :employed, person: user.person)
      employee.assign_job_title(title)
      employee.reload
      sign_in user
      [user, employee]
    end

    def client_ids
      inertia.props[:clients].map { |row| row[:id].to_s }
    end

    it "defaults a facilitator to the clients they manage" do
      _user, employee = sign_in_with_title("facilitator")
      managed = named_client(last_name: "Zulu", first_name: "Mia")
      named_client(last_name: "Alpha", first_name: "Ada")
      create(:clients_manager, client: managed, manager: employee, starts_at: 1.day.ago)

      get clients_url

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:can_filter_caseload]).to be(true)
      expect(inertia.props[:caseload_only]).to be(true)
      expect(client_ids).to eq([managed.id.to_s])
    end

    it "shows the full roster when a facilitator turns the preference off" do
      user, employee = sign_in_with_title("facilitator")
      user.update!(user_preferences: { "clients_caseload_only" => false })
      managed = named_client(last_name: "Zulu", first_name: "Mia")
      other = named_client(last_name: "Alpha", first_name: "Ada")
      create(:clients_manager, client: managed, manager: employee, starts_at: 1.day.ago)

      get clients_url

      expect(inertia.props[:caseload_only]).to be(false)
      expect(client_ids).to contain_exactly(managed.id.to_s, other.id.to_s)
    end

    it "defaults a director to the full roster" do
      _user, employee = sign_in_with_title("director")
      managed = named_client(last_name: "Zulu", first_name: "Mia")
      other = named_client(last_name: "Alpha", first_name: "Ada")
      create(:clients_manager, client: managed, manager: employee, starts_at: 1.day.ago)

      get clients_url

      expect(inertia.props[:can_filter_caseload]).to be(true)
      expect(inertia.props[:caseload_only]).to be(false)
      expect(client_ids).to contain_exactly(managed.id.to_s, other.id.to_s)
    end

    it "defaults an admin to the full roster" do
      user = create(:user, :admin)
      sign_in user
      named_client(last_name: "Zulu", first_name: "Mia")
      named_client(last_name: "Alpha", first_name: "Ada")

      get clients_url

      expect(inertia.props[:can_filter_caseload]).to be(true)
      expect(inertia.props[:caseload_only]).to be(false)
      expect(client_ids.size).to eq(2)
    end

    it "limits an attendant to the clients they currently attend" do
      user, employee = sign_in_with_title("attendant")
      user.update!(user_preferences: { "clients_caseload_only" => false })
      attended = create(:client)
      backup = create(:client)
      create(:client)
      create(:clients_attendant, client: attended, attendant: employee, starts_at: 1.day.ago)
      create(:clients_attendant, client: backup, attendant: employee, starts_at: 1.day.ago, role: :backup)

      get clients_url

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:can_filter_caseload]).to be(false)
      expect(inertia.props[:caseload_only]).to be(false)
      expect(client_ids).to eq([attended.id.to_s])
    end
  end

  describe "GET /show" do
    login_user(:admin)

    it "renders a successful response" do
      client = create(:client)

      get client_url(client)

      expect(response).to have_http_status(:ok)
      expect_inertia.to render_component "Clients/Show"
    end

    it "lists the same household templates on a current member and the household" do
      household = create(:household)
      member = create(:client)
      create(:households_client, household: household, client: member)
      household_template = create(:shift_template, :household, household: household, name: "Shared Week")
      create(:shift_template, client: member, name: "Solo Week")

      get client_url(member)
      member_ids = inertia.props[:client][:shift_templates].pluck(:id)

      get household_url(household)
      household_ids = inertia.props[:household][:shift_templates].pluck(:id)

      expect(member_ids).to eq([household_template.id])
      expect(household_ids).to eq(member_ids)
    end

    it "lists a former member's own templates after membership ends" do
      household = create(:household)
      member = create(:client)
      create(:households_client, :ended, household: household, client: member)
      create(:shift_template, :household, household: household, name: "Shared Week")
      client_template = create(:shift_template, client: member, name: "Solo Week")

      get client_url(member)

      expect(inertia.props[:client][:shift_templates].pluck(:id)).to eq([client_template.id])
    end

    it "includes the upcoming coverage gap count for admins" do
      client = create(:client)
      today = Time.zone.today.in_time_zone
      [[today, today + 1.day + 8.hours], [today + 1.day + 12.hours, today + 2.days]].each do |starts_at, ends_at|
        event = create(:calendar_event, starts_at: starts_at, ends_at: ends_at)
        create(:event_participant, calendar_event: event, participant: client)
        create(:shift, calendar_event: event)
      end

      get client_url(client)

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:can_view_open_shifts]).to be(true)
      expect(inertia.props[:open_shifts_count]).to eq(1)
    end

    it "ships overview props in lockstep for related collections" do
      client = create(:client, :with_profile)
      allergy = create(:client_allergy, client: client)
      diagnosis = create(:client_diagnosis, client: client)
      support_contact = create(:client_support_contact, client: client, is_emergency: true)
      create(:client_life_detail, client: client)
      manager = create(:employee)
      create(:clients_manager, client: client, manager: manager)
      attendant = create(:employee)
      create(:clients_attendant, client: client, attendant: attendant)
      backup = create(:employee)
      create(:clients_attendant, client: client, attendant: backup, role: :backup)
      doctor = create(:doctor)
      doctors_client = create(:doctors_client, client: client, doctor: doctor, notes: "PCP")
      medication = create(:medication)
      dosage = create(:dosage)
      prescription = create(:prescription, client: client, doctor: doctor, medication: medication, dosage: dosage, starts_at: Date.current, ends_at: nil)
      hospital_visit = create(:client_hospital_visit, client: client, doctor: doctor)
      vendor = create(:vendor)
      enrollment = create(:client_enrollment, client: client, vendor: vendor)
      training = create(:training)
      clients_training = create(:clients_training, client: client, training: training, required: true)

      get client_url(client)

      expect(response).to have_http_status(:ok)
      props = inertia.props[:client]
      expect(props[:allergies].pluck(:id)).to eq([allergy.id])
      expect(props[:diagnoses].pluck(:id)).to eq([diagnosis.id])
      expect(props[:support_contacts].pluck(:id)).to eq([support_contact.id])
      expect(props[:doctors].pluck(:id)).to eq([doctor.id])
      expect(props[:doctors].map { |row| row.dig(:person, :name) }).to eq([doctor.person.name])
      expect(props[:doctors_clients].pluck(:id)).to eq([doctors_client.id])
      expect(props[:doctors_clients].pluck(:doctor_id)).to eq([doctor.id])
      expect(props[:hospital_visits].pluck(:id)).to eq([hospital_visit.id])
      expect(props[:prescriptions].pluck(:id)).to eq([prescription.id])
      expect(props[:enrollments].pluck(:id)).to eq([enrollment.id])
      expect(props[:current_attendants].pluck(:id)).to eq([attendant.id])
      expect(props[:current_manager][:id]).to eq(manager.id)
      expect(props[:clients_trainings].pluck(:id)).to eq([clients_training.id])
      expect(props[:clients_trainings].pluck(:training_id)).to eq([training.id])
      expect(props[:clients_trainings].first[:required]).to be(true)
      expect(props[:active_allergies_count]).to eq(1)
      expect(props[:active_prescriptions_count]).to eq(1)
      expect(props[:emergency_contacts_count]).to eq(1)
      expect(props[:uci_number]).to eq(client.uci_number)
      expect(props[:life_detail][:adls]).to be_present
    end

  end

  describe "GET /new" do
    login_user(:admin)

    it "renders a successful response" do
      get new_client_url

      expect(response).to have_http_status(:ok)
      expect_inertia.to render_component "Clients/New"
    end

    it "includes street and city on regional center options" do
      regional_center = create(:regional_center, name: "Test Regional Center", active: true)
      create(
        :address,
        contact: regional_center.contact,
        address: "100 Main Street",
        city: "Oakland",
      )

      get new_client_url

      option = inertia.props[:regional_center_options].find { |entry| entry[:id] == regional_center.id }
      expect(option).to include(
        name: "Test Regional Center",
        street: "100 Main Street",
        city: "Oakland",
      )
    end

    it "defaults regional_center_id from the company regional center" do
      regional_center = create(:regional_center, name: "Company Regional Center", active: true)
      Company.instance.update!(regional_center:)

      get new_client_url

      expect(inertia.props[:client][:regional_center_id]).to eq(regional_center.id)
    end

    it "includes facilitator options from the facilitator roster" do
      facilitator_title = Employee::JobTitle.find_by!(slug: "facilitator")
      facilitator = create(:employee, :employed).tap do |employee|
        employee.assign_job_title(facilitator_title)
        employee.reload
      end
      create(:employee, :employed)

      get new_client_url

      option_ids = inertia.props[:facilitator_options].map { |row| row[:id].to_s }
      expect(option_ids).to eq([facilitator.id.to_s])
    end
  end

  describe "GET /edit" do
    login_user(:admin)

    it "renders a successful response" do
      client = create(:client)

      get edit_client_url(client)

      expect(response).to have_http_status(:ok)
      expect_inertia.to render_component "Clients/Edit"
    end
  end

  describe "POST /create" do
    login_user(:admin)

    context "with valid parameters" do
      it "creates a new Client" do
        expect {
          post clients_url, params: valid_attributes
        }.to change(Client, :count).by(1)
      end

      it "redirects to the created client" do
        post clients_url, params: valid_attributes

        expect(response).to redirect_to(client_url(Client.last))
      end

      it "provisions a pending login invitation and stores the login email on the person contact" do
        expect {
          post clients_url, params: valid_attributes
        }.to change(User, :count).by(1)
          .and change { ActionMailer::Base.deliveries.count }.by(1)

        person = Client.last.person
        expect(person.user).to be_invitation_pending
        expect(person.user.email).to eq("new.client@example.com")
        expect(person.contact.emails.pluck(:email)).to eq(["new.client@example.com"])
      end

      it "assigns a facilitator when manager_id is provided" do
        facilitator_title = Employee::JobTitle.find_by!(slug: "facilitator")
        facilitator = create(:employee, :employed).tap do |employee|
          employee.assign_job_title(facilitator_title)
          employee.reload
        end

        expect {
          post clients_url, params: valid_attributes.deep_merge(login: { manager_id: facilitator.id })
        }.to change(Client, :count).by(1)
          .and change(ClientsManager, :count).by(1)

        client = Client.order(:created_at).last
        expect(client.current_manager).to eq(facilitator)
      end
    end

    context "with invalid parameters" do
      it "does not create a new Client" do
        expect {
          post clients_url, params: invalid_attributes
        }.not_to change(Client, :count)
      end

      it "redirects back to the new client page" do
        post clients_url, params: invalid_attributes
        expect(response).to redirect_to(new_client_url)
      end

    end

    context "without a login email" do
      it "rolls back the client, person, and manager assignment" do
        facilitator_title = Employee::JobTitle.find_by!(slug: "facilitator")
        facilitator = create(:employee, :employed).tap do |employee|
          employee.assign_job_title(facilitator_title)
          employee.reload
        end
        attrs = valid_attributes.deep_merge(login: { manager_id: facilitator.id, login_email: "" })

        expect {
          post clients_url, params: attrs
        }.not_to(change { [Client.count, Person.count, User.count, ClientsManager.count] })

        expect(response).to redirect_to(new_client_url)
      end
    end
  end

  describe "PATCH /update" do
    login_user(:admin)

    context "with valid parameters" do
      it "updates the requested client" do
        client = create(:client)

        patch client_url(client), params: { client: { number: "changed" } }
        client.reload

        expect(client.number).to eq("changed")
      end

      it "redirects to the client profile tab" do
        client = create(:client)

        patch client_url(client), params: { client: { number: "changed" } }
        client.reload

        expect(response).to redirect_to(client_url(client, tab: "profile"))
      end

      it "updates whether the client requires 24-hour coverage" do
        client = create(:client)

        patch client_url(client), params: { client: { requires_24_hour_coverage: false } }

        expect(client.reload.requires_24_hour_coverage).to be(false)
      end

      it "updates CA and IHSS profile fields" do
        client = create(:client, regional_center: nil, referred_by_other: "Temporary referral")
        regional_center = RegionalCenter.find_by!(code: "rceb")

        patch client_url(client), params: {
          client: {
            uci_number: "1234567",
            regional_center_id: regional_center.id,
            referred_by_other: "",
            ihss_authorized_hours: 40.5,
            ihss_share_of_cost: 12.0,
            life_detail_attributes: {
              adls: "Needs meal support",
              risk_flags: "Elopement",
            },
          },
        }
        client.reload

        expect(client.uci_number).to eq("1234567")
        expect(client.regional_center).to eq(regional_center)
        expect(client.ihss_authorized_hours).to eq(40.5)
        expect(client.life_detail.adls).to eq("Needs meal support")
        expect(client.life_detail.risk_flags).to eq("Elopement")
      end

      it "updates referred_by_other for privately funded clients" do
        client = create(:client, regional_center: nil, referred_by_other: "Initial referral")

        patch client_url(client), params: {
          client: {
            referred_by_other: "Privately funded",
          },
        }
        client.reload

        expect(client.referred_by_other).to eq("Privately funded")
        expect(client.regional_center).to be_nil
      end
    end

    context "with invalid parameters" do
      it "redirects back to the edit client page" do
        client = create(:client)

        patch client_url(client), params: invalid_attributes

        expect(response).to redirect_to(edit_client_url(client))
      end

    end
  end

  describe "DELETE /destroy" do
    login_user(:admin)

    it "destroys the requested client" do
      client = create(:client)
      expect {
        delete client_url(client)
      }.to change(Client, :count).by(-1)
    end

    it "redirects to the clients list" do
      client = create(:client)
      delete client_url(client)
      expect(response).to redirect_to(clients_url)
    end
  end

  describe "GET /schedule" do
    login_user(:admin)

    it "renders a successful response" do
      client = create(:client)

      get schedule_client_url(client)

      expect(response).to have_http_status(:ok)
      expect_inertia.to render_component "Clients/Schedule"
      expect(inertia.props[:client][:slug]).to eq(client.slug)
      expect(inertia.props[:client][:full_name]).to eq(client.full_name)
      expect(inertia.props[:client]).to have_key(:color_mappings)
      expect(inertia.props[:client]).to have_key(:shift_templates)
      expect(inertia.props[:client]).to have_key(:clients_attendants)
      expect(inertia.props[:client]).not_to have_key(:allergies)
    end

    it "redirects a household member to the household schedule scoped to that client" do
      client = create(:client)
      household = create(:household)
      create(:households_client, household: household, client: client, starts_at: 1.month.ago.to_date)

      get schedule_client_url(client), params: { date: "2026-11-22", view: "week" }

      expect(response).to redirect_to(
        schedule_household_path(household, client: client.slug, date: "2026-11-22", view: "week"),
      )
    end

    it "renders the client schedule after the household membership ended" do
      client = create(:client)
      create(:households_client, household: create(:household), client: client, starts_at: 2.months.ago.to_date, ends_at: 1.month.ago.to_date)

      get schedule_client_url(client)

      expect_inertia.to render_component "Clients/Schedule"
    end

    it "includes schedules within the date range" do
      client = create(:client)
      employee = create(:employee)

      # Create an event within the range
      in_range_shift = create(:shift, employee: employee)
      in_range_event = create(:calendar_event,
        shift: in_range_shift,
        starts_at: Time.current.beginning_of_month + 5.days,
        ends_at: Time.current.beginning_of_month + 5.days + 2.hours,)
      create(:event_participant, calendar_event: in_range_event, participant: client)

      # Create an event outside the range (month view can extend ~6 days before the 1st)
      out_of_range_shift = create(:shift, employee: employee)
      out_of_range_event = create(:calendar_event,
        shift: out_of_range_shift,
        starts_at: Time.current.beginning_of_month - 15.days,
        ends_at: Time.current.beginning_of_month - 15.days + 2.hours,)
      create(:event_participant, calendar_event: out_of_range_event, participant: client)

      # Request the current month's schedule
      get schedule_client_url(client), params: { view: "month", date: Time.current.to_date.to_s }

      expect(response).to have_http_status(:ok)
      expect_inertia.to render_component "Clients/Schedule"

      schedule_ids = inertia.props[:schedules].map { |s| s[:id] } # rubocop:disable Rails/Pluck
      expect(schedule_ids).to include(in_range_event.id)
      expect(schedule_ids).not_to include(out_of_range_event.id)
    end

    it "expands recurring non-shift masters into occurrence rows with master_id and occurrence_starts_at" do
      client = create(:client)
      master = create(
        :calendar_event,
        starts_at: Time.zone.local(2026, 10, 1, 9, 0, 0),
        ends_at: Time.zone.local(2026, 10, 1, 17, 0, 0),
      )
      create(
        :calendar_recurring_pattern,
        calendar_event: master,
        recurring_type: :weekly,
        offset: 1,
        day_of_week: 1,
        end_date: nil,
        max_occurrences: nil,
      )
      create(:event_participant, calendar_event: master, participant: client)

      get schedule_client_url(client), params: { view: "month", date: "2026-11-22" }

      expect(response).to have_http_status(:ok)
      schedules = inertia.props[:schedules]
      expect(schedules.length).to be >= 3
      expect(schedules).to all(include(master_id: master.id, is_recurring: true))
      expect(schedules.map { |row| row[:starts_at].to_date }).to include(
        Date.new(2026, 11, 16),
        Date.new(2026, 11, 23),
        Date.new(2026, 11, 30),
      )
      expect(schedules.pluck(:id)).to all(include("#{master.id}__"))
      expect(schedules.pluck(:occurrence_starts_at)).to all(be_present)
    end
  end
end
