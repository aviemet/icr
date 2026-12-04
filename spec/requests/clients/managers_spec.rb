require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "/clients/:client_slug/managers" do
  login_user(:admin)

  describe "POST /create" do
    it "assigns a facilitator without requiring date params" do
      client = create(:client)
      facilitator = create(:employee)

      expect {
        post client_managers_url(client), params: {
          clients_manager: { manager_id: facilitator.id },
        }
      }.to change(ClientsManager, :count).by(1)

      expect(response).to redirect_to(client_url(client, tab: "care"))
      created = ClientsManager.order(:created_at).last
      expect(created.client_id).to eq(client.id)
      expect(created.manager_id).to eq(facilitator.id)
      expect(created.ends_at).to be_nil
    end

    it "rejects a second active facilitator" do
      client = create(:client)
      create(:clients_manager, client: client, manager: create(:employee))

      expect {
        post client_managers_url(client), params: {
          clients_manager: { manager_id: create(:employee).id },
        }
      }.not_to change(ClientsManager, :count)
    end
  end

  describe "PATCH /update" do
    it "transfers with last and first day" do
      client = create(:client)
      current = create(:employee)
      incoming = create(:employee)
      assignment = create(
        :clients_manager,
        client: client,
        manager: current,
        starts_at: 1.week.ago.beginning_of_day,
      )

      expect {
        patch client_manager_url(client, assignment), params: {
          clients_manager: {
            manager_id: incoming.id,
            ends_at: Date.current.to_s,
            starts_at: (Date.current + 1.day).to_s,
          },
        }
      }.to change(ClientsManager, :count).by(1)

      expect(response).to redirect_to(client_url(client, tab: "care"))
      expect(assignment.reload.ends_at.to_date).to eq(Date.current)
      expect(ClientsManager.order(:created_at).last.manager_id).to eq(incoming.id)
    end
  end

  describe "PATCH /update without a new manager" do
    it "ends the assignment on the given day" do
      client = create(:client)
      assignment = create(:clients_manager, client: client, starts_at: 1.week.ago.beginning_of_day)

      patch client_manager_url(client, assignment), params: { clients_manager: { ends_at: Date.current.to_s } }

      expect(response).to redirect_to(client_url(client, tab: "care"))
      expect(assignment.reload.ends_at.to_date).to eq(Date.current)
    end

    it "keeps the assignment open when the end date precedes its start" do
      client = create(:client)
      assignment = create(:clients_manager, client: client, starts_at: 1.week.ago.beginning_of_day)

      patch client_manager_url(client, assignment), params: { clients_manager: { ends_at: 2.weeks.ago.to_date.to_s } }

      expect(response).to redirect_to(client_url(client, tab: "care"))
      expect(flash[:alert]).to be_present
      expect(assignment.reload.ends_at).to be_nil
    end

    it "keeps the current facilitator when the reassignment dates are incomplete" do
      client = create(:client)
      assignment = create(:clients_manager, client: client, starts_at: 1.week.ago.beginning_of_day)

      expect {
        patch client_manager_url(client, assignment), params: {
          clients_manager: { manager_id: create(:employee).id, ends_at: Date.current.to_s },
        }
      }.not_to change(ClientsManager, :count)

      expect(flash[:alert]).to be_present
      expect(assignment.reload.ends_at).to be_nil
    end
  end

  describe "DELETE /destroy" do
    it "ends the assignment and keeps its history" do
      client = create(:client)
      assignment = create(:clients_manager, client: client, starts_at: 1.week.ago.beginning_of_day)

      expect { delete client_manager_url(client, assignment) }.not_to change(ClientsManager, :count)

      expect(response).to redirect_to(client_url(client, tab: "care"))
      expect(assignment.reload.ends_at).to be_present
    end
  end
end
