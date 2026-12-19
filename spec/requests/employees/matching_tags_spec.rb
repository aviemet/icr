# frozen_string_literal: true

require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Employees::MatchingTags" do
  login_user(:admin)

  let(:employee) { create(:employee, :employed) }

  it "assigns active tags and returns to the profile tab" do
    tag = create(:matching_tag)
    archived = create(:matching_tag, :archived)

    put employee_matching_tags_url(employee), params: { matching_tags: { matching_tag_ids: [tag.id, archived.id] } }

    expect(response).to redirect_to(employee_url(employee, tab: "profile"))
    expect(employee.reload.matching_tags).to contain_exactly(tag)
  end

  it "clears every tag when the list is empty" do
    create(:employee_matching_tagging, employee: employee)

    put employee_matching_tags_url(employee), params: { matching_tags: { matching_tag_ids: [] } }, as: :json

    expect(employee.reload.matching_tags).to be_empty
  end

  it "ships the employee tags and the active tag options on show" do
    tag = create(:matching_tag)
    create(:employee_matching_tagging, employee: employee, matching_tag: tag)
    archived = create(:matching_tag, :archived)

    get employee_url(employee)

    expect(inertia.props[:employee][:matching_tags].pluck(:id)).to eq([tag.id])
    option_ids = inertia.props[:matching_tag_options].pluck(:id)
    expect(option_ids).to include(tag.id)
    expect(option_ids).not_to include(archived.id)
  end
end
