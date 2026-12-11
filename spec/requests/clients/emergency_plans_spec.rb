# frozen_string_literal: true

require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Clients::EmergencyPlans" do
  describe "PUT /clients/:client_slug/emergency_plan" do
    login_user(:admin)

    it "creates the plan with nested responses and returns to the emergency section" do
      client = create(:client)
      contact = create(:client_support_contact, client: client)

      expect {
        put client_emergency_plan_url(client), params: {
          emergency_plan: {
            annual_review_month: "7",
            quarterly_review_months: ["1", "4"],
            emergency_contact_1_id: contact.id,
            ambulatory: "",
            responses_attributes: [
              { kind: "fire", description: "Exit through the front door.", position: 0 },
              { kind: "other", label: "COVID", description: "Isolate in the bedroom.", position: 3 },
            ],
          },
        }
      }.to change(Client::EmergencyPlan, :count).by(1)

      expect(response).to redirect_to(client_url(client, tab: "care", section: "emergency"))

      plan = client.reload.emergency_plan
      expect(plan.emergency_contact_1_id).to eq(contact.id)
      expect(plan.ambulatory).to be_nil
      expect(plan.quarterly_review_months).to eq([1, 4])
      expect(plan.responses.map(&:kind)).to contain_exactly("fire", "other")
      expect(plan.responses.find(&:kind_other?).label).to eq("COVID")
    end

    it "rejects a support contact from another client" do
      client = create(:client)
      foreign_contact = create(:client_support_contact)

      expect {
        put client_emergency_plan_url(client), params: {
          emergency_plan: {
            emergency_contact_1_id: foreign_contact.id,
          },
        }
      }.not_to change(Client::EmergencyPlan, :count)

      expect(response).to redirect_to(client_url(client, tab: "care", section: "emergency"))
    end
  end

  describe "authorization" do
    it "forbids an attendant who can show the client but cannot update it" do
      client = create(:client)
      attendant = create(:employee, :employed)
      user = create(:user, person: attendant.person)
      create(:clients_attendant, client: client, attendant: attendant)
      sign_in user

      expect {
        put client_emergency_plan_url(client), params: {
          emergency_plan: { annual_review_month: "3" },
        }
      }.not_to change(Client::EmergencyPlan, :count)

      expect(response).to have_http_status(:redirect).or have_http_status(:forbidden)
    end
  end

  describe "GET /clients/:slug" do
    login_user(:admin)

    it "ships emergency plan contact and response ids in lockstep with the client" do
      client = create(:client)
      contact = create(:client_support_contact, client: client)
      evacuation = create(:client_support_contact, client: client, relationship: :family)
      plan = create(:client_emergency_plan, client: client, emergency_contact_1: contact, evacuation_contact_1: evacuation)
      fire = create(:client_emergency_plan_response, emergency_plan: plan, kind: :fire)
      other = create(:client_emergency_plan_response, :other, emergency_plan: plan)

      get client_url(client)

      props = inertia.props[:client]
      expect(props[:emergency_plan][:id]).to eq(plan.id)
      expect(props[:emergency_plan][:emergency_contact_1_id]).to eq(contact.id)
      expect(props[:emergency_plan][:evacuation_contact_1_id]).to eq(evacuation.id)
      expect(props[:support_contacts].pluck(:id)).to include(contact.id, evacuation.id)
      expect(props[:emergency_plan][:responses].pluck(:id)).to contain_exactly(fire.id, other.id)
    end
  end

  describe "PDF downloads" do
    login_user(:admin)

    it "downloads the emergency plan PDF and records the report request" do
      client = create(:client)
      create(:client_emergency_plan, client: client)

      get emergency_plan_pdf_client_url(client)

      expect(response).to have_http_status(:ok)
      expect(response.media_type).to eq("application/pdf")
      expect(response.body).to start_with("%PDF")

      request_record = ReportRequest.last
      expect(request_record.definition_snapshot["slug"]).to eq("client-emergency-assistance-plan")
      expect(request_record.params["client_id"]).to eq(client.id)
      expect(request_record.file).to be_attached
    end

    it "downloads the emergency card PDF" do
      client = create(:client)
      create(:client_emergency_plan, client: client)

      get emergency_plan_card_client_url(client)

      expect(response).to have_http_status(:ok)
      expect(response.media_type).to eq("application/pdf")
      expect(response.body).to start_with("%PDF")
      expect(ReportRequest.last.definition_snapshot["slug"]).to eq("client-emergency-assistance-card")
    end
  end
end
