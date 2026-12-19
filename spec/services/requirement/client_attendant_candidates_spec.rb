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

  it "ships matching tag facets from the client and per-employee tag hits keyed to those facets" do
    client = create(:client)
    pets = create(:matching_tag, name: "Spec pets", position: 1)
    spanish = create(:matching_tag, name: "Spec bilingual", position: 0)
    employee_only = create(:matching_tag, name: "Spec overnight")
    create(:client_matching_tagging, client: client, matching_tag: pets)
    create(:client_matching_tagging, client: client, matching_tag: spanish)

    matched = create(:employee, :employed)
    create(:employee_matching_tagging, employee: matched, matching_tag: pets)
    create(:employee_matching_tagging, employee: matched, matching_tag: spanish)
    partial = create(:employee, :employed)
    create(:employee_matching_tagging, employee: partial, matching_tag: pets)
    create(:employee_matching_tagging, employee: partial, matching_tag: employee_only)
    untagged = create(:employee, :employed)

    payload = described_class.call(client: client, employees: [matched, partial, untagged])

    facet_ids = payload[:facets][:matching_tags].pluck(:id)
    expect(facet_ids).to eq([spanish.id.to_s, pets.id.to_s])

    rows = payload[:employees].index_by { |row| row[:id] }
    expect(rows.keys).to contain_exactly(matched.id.to_s, partial.id.to_s, untagged.id.to_s)
    expect(rows[matched.id.to_s][:met_matching_tag_ids]).to eq(facet_ids)
    expect(rows[partial.id.to_s][:met_matching_tag_ids]).to eq([pets.id.to_s])
    expect(rows[untagged.id.to_s][:met_matching_tag_ids]).to eq([])
    expect(payload[:employees].flat_map { |row| row[:met_matching_tag_ids] }).to all(be_in(facet_ids))
  end
end
