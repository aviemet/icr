# frozen_string_literal: true

require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Clients::Attendants", type: :request do
  login_user(:admin)

  describe "POST /create" do
    it "assigns an attendant and redirects to the attendants section" do
      client = create(:client)
      attendant = create(:employee, :employed)

      expect {
        post client_attendants_url(client), params: {
          clients_attendant: {
            attendant_id: attendant.id,
            starts_at: Time.current,
          },
        }
      }.to change(ClientsAttendant, :count).by(1)

      expect(response).to redirect_to(client_url(client, tab: "care", section: "attendants"))
      expect(ClientsAttendant.order(:created_at).last.role).to eq("attendant")
    end

    it "persists a backup role" do
      client = create(:client)
      attendant = create(:employee, :employed)

      post client_attendants_url(client), params: {
        clients_attendant: {
          attendant_id: attendant.id,
          starts_at: Time.current,
          role: "backup",
        },
      }

      expect(response).to redirect_to(client_url(client, tab: "care", section: "attendants"))
      expect(ClientsAttendant.order(:created_at).last.role).to eq("backup")
    end

    it "returns inertia errors when assignment is blocked by requirements" do
      client = create(:client)
      training = create(:training, name: "Client Protocol")
      requirement = create(:requirement, :for_client, scope: client, name: "Protocol")
      create(:requirement_item, requirement: requirement, fulfillable: training)
      attendant = create(:employee, :employed)

      expect {
        post client_attendants_url(client), params: {
          clients_attendant: {
            attendant_id: attendant.id,
            starts_at: Time.current,
          },
        }
      }.not_to change(ClientsAttendant, :count)

      expect(response).to redirect_to(client_url(client, tab: "care", section: "attendants"))
      expect(session[:inertia_errors]).to be_present
    end
  end

  describe "DELETE /destroy" do
    it "removes the assignment and redirects to the attendants section" do
      client = create(:client)
      assignment = create(:clients_attendant, client: client)

      expect {
        delete client_attendant_url(client, assignment)
      }.to change(ClientsAttendant, :count).by(-1)

      expect(response).to redirect_to(client_url(client, tab: "care", section: "attendants"))
    end
  end

  describe "PATCH /update" do
    it "changes the role and redirects to the attendants section" do
      client = create(:client)
      assignment = create(:clients_attendant, client: client)

      patch client_attendant_url(client, assignment), params: { clients_attendant: { role: "backup" } }

      expect(response).to redirect_to(client_url(client, tab: "care", section: "attendants"))
      expect(assignment.reload.role).to eq("backup")
    end

    it "saves a color into the client's color map while custom colors are on" do
      client = create(:client)
      client.update_custom_attendant_colors!(true)
      assignment = create(:clients_attendant, client: client)

      patch client_attendant_url(client, assignment), params: { clients_attendant: { color: "#aa00bb" } }

      expect(response).to redirect_to(client_url(client, tab: "care", section: "attendants"))
      expect(client.reload.color_for("employees", assignment.attendant_id)).to eq("#aa00bb")
    end

    it "returns inertia errors for a color while custom colors are off" do
      client = create(:client)
      assignment = create(:clients_attendant, client: client)

      patch client_attendant_url(client, assignment), params: { clients_attendant: { color: "#aa00bb" } }

      expect(session[:inertia_errors]).to be_present
      expect(client.reload.color_for("employees", assignment.attendant_id)).to be_nil
    end

    it "returns inertia errors for an invalid role" do
      client = create(:client)
      assignment = create(:clients_attendant, client: client)

      patch client_attendant_url(client, assignment), params: { clients_attendant: { role: "bogus" } }

      expect(response).to redirect_to(client_url(client, tab: "care", section: "attendants"))
      expect(session[:inertia_errors]).to be_present
      expect(assignment.reload.role).to eq("attendant")
    end
  end
end
