# frozen_string_literal: true

require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Settings::MatchingTags", type: :request do
  describe "as a settings manager" do
    login_user(:admin)

    it "lists tags with client and employee usage counts" do
      tag = create(:matching_tag)
      create(:client_matching_tagging, matching_tag: tag)
      create_list(:employee_matching_tagging, 2, matching_tag: tag)

      get settings_matching_tags_path

      expect(response).to have_http_status(:ok)
      row = inertia.props.deep_symbolize_keys[:matching_tags].find { |entry| entry[:id] == tag.id }
      expect(row).to include(clients_count: 1, employees_count: 2, active: true)
    end

    it "creates a tag at the end of the list" do
      last_position = MatchingTag.maximum(:position).to_i

      expect {
        post settings_matching_tags_path, params: { matching_tag: { name: "Spec cat friendly" } }
      }.to change(MatchingTag, :count).by(1)

      expect(response).to redirect_to(settings_matching_tags_path)
      expect(MatchingTag.find_by!(name: "Spec cat friendly").position).to eq(last_position + 1)
    end

    it "updates a tag" do
      tag = create(:matching_tag)

      patch settings_matching_tag_path(tag), params: { matching_tag: { description: "Lives with cats" } }

      expect(tag.reload.description).to eq("Lives with cats")
    end

    it "archives an in-use tag and destroys an unused one" do
      used = create(:matching_tag)
      create(:employee_matching_tagging, matching_tag: used)
      unused = create(:matching_tag)

      delete settings_matching_tag_path(used)
      delete settings_matching_tag_path(unused)

      expect(used.reload.active).to be(false)
      expect(MatchingTag.exists?(unused.id)).to be(false)
    end
  end

  describe "as an employee without settings access" do
    it "blocks the page and every write" do
      employee = create(:employee, :employed)
      user = create(:user, person: employee.person)
      user.confirm
      sign_in user
      tag = create(:matching_tag)

      get settings_matching_tags_path
      expect(response).not_to have_http_status(:ok)

      expect {
        post settings_matching_tags_path, params: { matching_tag: { name: "Spec blocked" } }
      }.not_to change(MatchingTag, :count)

      delete settings_matching_tag_path(tag)
      expect(tag.reload.active).to be(true)
    end
  end
end
