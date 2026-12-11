# frozen_string_literal: true

require "rails_helper"

RSpec.describe Reports::Custom::ClientEmergencyAssistancePlan do
  let(:user) do
    create(:user).tap do |record|
      record.confirm
      record.add_role(:admin)
    end
  end
  let(:client) { create(:client) }
  let(:snapshot) do
    {
      "name" => "Client Emergency Assistance Plan",
      "slug" => "client-emergency-assistance-plan",
      "resource_key" => "client_emergency_assistance_plan",
      "mode" => "custom",
      "format" => "pdf",
    }
  end

  it "builds a PDF for an authorized client" do
    contact = create(:client_support_contact, client: client)
    plan = create(:client_emergency_plan, client: client, emergency_contact_1: contact)
    create(:client_emergency_plan_response, emergency_plan: plan, kind: :fire)

    result = described_class.call(
      user: user,
      params: { "client_id" => client.id },
      snapshot: snapshot,
    )

    expect(result[:content_type]).to eq("application/pdf")
    expect(result[:content]).to start_with("%PDF")
    expect(result[:filename]).to include("client-emergency-plan-")
    expect(result[:filename]).not_to include("card")
    expect(result[:content].bytesize).to be > 500
  end

  it "rejects a client outside the user policy scope" do
    other_user = create(:user).tap(&:confirm)

    expect {
      described_class.call(
        user: other_user,
        params: { "client_id" => client.id },
        snapshot: snapshot,
      )
    }.to raise_error(Pundit::NotAuthorizedError)
  end
end
