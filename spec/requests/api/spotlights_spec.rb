require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Api::Spotlights", type: :request do
  login_user(:admin)

  describe "GET /index" do
    it "returns an empty array by default" do
      get api_spotlights_url
      expect(response).to be_successful

      json = response.parsed_body
      expect(json).to eq([])
    end

    it "returns matching employees and clients for a query" do
      employee_person = create(:person, first_name: "Spotlight", last_name: "Employee")
      client_person = create(:person, first_name: "Spotlight", last_name: "Client")
      other_person = create(:person, first_name: "Other", last_name: "Person")

      employee = create(:employee, person: employee_person)
      client = create(:client, person: client_person)
      other_client = create(:client, person: other_person)

      get api_spotlights_url, params: { q: "Spotlight" }
      expect(response).to be_successful

      json = response.parsed_body
      types_and_slugs = json.map { |item| [item["type"], item["slug"]] }

      expect(types_and_slugs).to include(["employee", employee.slug], ["client", client.slug])
      expect(types_and_slugs).not_to include(["client", other_client.slug])
    end

    it "returns trainings, doctors, households and vendors for a matching query when vendors are enabled" do
      Flipper.enable(:vendors)
      training = create(:training, name: "Spotlight Safety Training")
      doctor_person = create(:person, first_name: "Spotlight", last_name: "Doctor")
      household = create(:household, name: "Spotlight Household")
      vendor = create(:vendor, name: "Spotlight Vendor")

      create(:doctor, person: doctor_person)

      get api_spotlights_url, params: { q: "Spotlight" }
      expect(response).to be_successful

      json = response.parsed_body

      types = json.pluck("type")
      training_ids = json.select { |item| item["type"] == "training" }.pluck("id")
      doctor_slugs = json.select { |item| item["type"] == "doctor" }.pluck("slug")
      household_slugs = json.select { |item| item["type"] == "household" }.pluck("slug")
      vendor_slugs = json.select { |item| item["type"] == "vendor" }.pluck("slug")

      expect(types).to include("training", "doctor", "household", "vendor")
      expect(training_ids).to include(training.id)
      expect(doctor_slugs).to include(Doctor.last.slug)
      expect(household_slugs).to include(household.slug)
      expect(vendor_slugs).to include(vendor.slug)
    end

    it "omits vendors from search results when the vendors feature is disabled" do
      Flipper.disable(:vendors)
      create(:vendor, name: "Spotlight Vendor")

      get api_spotlights_url, params: { q: "Spotlight" }
      expect(response).to be_successful

      vendor_slugs = response.parsed_body.select { |item| item["type"] == "vendor" }.pluck("slug")
      expect(vendor_slugs).to be_empty
    end

    it "returns system reports matching the query by name or description" do
      by_name = create(:report_definition, name: "Zebra Spotlight Report", description: "Credentials")
      by_description = create(:report_definition, name: "Credentials", description: "Zebra spotlight details")
      unrelated = create(:report_definition, name: "Client Roster", description: "Active clients")

      get api_spotlights_url, params: { q: "zebra spotlight" }

      report_slugs = response.parsed_body.select { |item| item["type"] == "report" }.pluck("slug")
      expect(report_slugs).to include(by_name.slug, by_description.slug)
      expect(report_slugs).not_to include(unrelated.slug)
    end

    context "when signed in as an employee limited to their own clients and trainings" do
      let(:job_title) { create(:job_title) }
      let(:employee) { create(:employee, :employed) }
      let(:attended_client) { create(:client) }

      before do
        [[:index, ReportDefinition], [:show, ReportDefinition]].each do |action, resource|
          job_title.add_role(action, resource)
        end
        employee.assign_job_title(job_title)
        create(:clients_attendant, attendant: employee, client: attended_client, starts_at: 1.day.ago)
        sign_in create(:user, person: employee.person)
      end

      it "returns only the doctors, trainings, and reports the employee can reach" do
        attended_doctor = create(:doctor, person: create(:person, first_name: "Spotlight", last_name: "Attended"))
        other_doctor = create(:doctor, person: create(:person, first_name: "Spotlight", last_name: "Other"))
        create(:doctors_client, doctor: attended_doctor, client: attended_client)
        create(:doctors_client, doctor: other_doctor, client: create(:client))
        assigned_training = create(:training, name: "Spotlight Assigned Training")
        other_training = create(:training, name: "Spotlight Other Training")
        create(:employees_training, employee: employee, training: assigned_training)
        credential_report = create(:report_definition, name: "Spotlight Credentials")
        roster_report = create(
          :report_definition,
          name: "Spotlight Roster", resource_key: "employee_roster", columns: %w[status], default_filters: {},
        )

        get api_spotlights_url, params: { q: "Spotlight" }

        expect(response).to be_successful
        ids_by_type = response.parsed_body.group_by { |item| item["type"] }.transform_values { |items| items.pluck("id") }
        expect(ids_by_type["doctor"]).to eq([attended_doctor.id])
        expect(ids_by_type["training"]).to eq([assigned_training.id])
        expect(ids_by_type["training"]).not_to include(other_training.id)
        expect(ids_by_type.fetch("report", [])).to eq([credential_report.id])
        expect(ids_by_type.fetch("report", [])).not_to include(roster_report.id)
      end
    end
  end
end
