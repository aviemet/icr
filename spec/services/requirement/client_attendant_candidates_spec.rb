# frozen_string_literal: true

require "rails_helper"

RSpec.describe Requirement::ClientAttendantCandidates do
  it "returns schedule-requirement and required-training facets with per-employee fulfillment" do
    client = create(:client)
    training = create(:training, name: "Client Protocol")
    extra_training = create(:training, name: "CPR")
    requirement = create(:requirement, :for_client, scope: client, name: "Protocol")
    create(:requirement_item, requirement: requirement, fulfillable: training)
    create(:clients_training, client: client, training: extra_training, required: true)

    eligible = create(:employee, :employed)
    create(:employees_training, :completed, employee: eligible, training: training)
    create(:employees_training, :completed, employee: eligible, training: extra_training)

    blocked = create(:employee, :employed)

    payload = described_class.call(client: client, employees: [eligible, blocked])

    expect(payload[:facets][:requirements]).to contain_exactly(
      hash_including(id: requirement.id.to_s, name: "Protocol"),
    )
    expect(payload[:facets][:trainings]).to contain_exactly(
      hash_including(id: training.id.to_s, name: "Client Protocol", required: false),
      hash_including(id: extra_training.id.to_s, name: "CPR", required: true),
    )

    eligible_row = payload[:employees].find { |row| row[:id] == eligible.id.to_s }
    blocked_row = payload[:employees].find { |row| row[:id] == blocked.id.to_s }

    expect(eligible_row[:met_requirement_ids]).to eq([requirement.id.to_s])
    expect(eligible_row[:met_training_ids]).to contain_exactly(training.id.to_s, extra_training.id.to_s)
    expect(eligible_row[:unmet_names]).to eq([])

    expect(blocked_row[:met_requirement_ids]).to eq([])
    expect(blocked_row[:met_training_ids]).to eq([])
    expect(blocked_row[:unmet_names]).to eq(["Protocol"])
  end
end
