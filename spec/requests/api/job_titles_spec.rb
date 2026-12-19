require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Api::JobTitles", type: :request do
  login_user(:admin)

  describe "GET /options" do
    it "returns option data for all job titles" do
      job_titles = create_list(:job_title, 2)

      get api_job_titles_options_url
      expect(response).to be_successful

      json = response.parsed_body
      slugs = job_titles.map(&:slug)

      expect(json).not_to be_empty
      expect(json.pluck("slug")).to include(*slugs)
    end

    it "returns job title and department positions in custom order" do
      department = create(:department, position: 7)
      later_job_title = create(:job_title, name: "Zebra", position: 20, department: department)
      earlier_job_title = create(:job_title, name: "Alpha", position: 10, department: nil)

      get api_job_titles_options_url
      expect(response).to be_successful

      ordered_records = response.parsed_body.select do |record|
        [later_job_title.id, earlier_job_title.id].include?(record["id"])
      end

      expect(ordered_records.pluck("id")).to eq([earlier_job_title.id, later_job_title.id])
      expect(ordered_records.pluck("position")).to eq([10, 20])
      expect(ordered_records.first["department_position"]).to be_nil
      expect(ordered_records.second["department_position"]).to eq(7)
      expect(ordered_records.second["department_name"]).to eq(department.name)
    end
  end
end
