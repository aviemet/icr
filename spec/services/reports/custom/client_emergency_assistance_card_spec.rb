# frozen_string_literal: true

require "rails_helper"

RSpec.describe Reports::Custom::ClientEmergencyAssistanceCard do
  let(:user) do
    create(:user).tap do |record|
      record.confirm
      record.add_role(:admin)
    end
  end
  let(:client) { create(:client) }
  let(:snapshot) do
    {
      "name" => "Client Emergency Assistance Card",
      "slug" => "client-emergency-assistance-card",
      "resource_key" => "client_emergency_assistance_card",
      "mode" => "custom",
      "format" => "pdf",
    }
  end

  it "builds a PDF whose filename identifies the card export" do
    create(:client_emergency_plan, client: client)

    result = described_class.call(
      user: user,
      params: { "client_id" => client.id },
      snapshot: snapshot,
    )

    expect(result[:content_type]).to eq("application/pdf")
    expect(result[:content]).to start_with("%PDF")
    expect(result[:filename]).to include("client-emergency-plan-card-")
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
