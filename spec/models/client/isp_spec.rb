require "rails_helper"

RSpec.describe Client::Isp do
  let(:client) { create(:client) }

  describe "template objective seeding" do
    it "copies template objectives when created from a template with no objectives submitted" do
      template = IspTemplate.create!(name: "Standard ISP", review_cadence: :quarterly)
      template.isp_template_objectives.create!(title: "Meal Prep", category: "Daily Living", description: "Prepare lunch twice weekly", position: 0)
      template.isp_template_objectives.create!(title: "Transit", category: "Community", position: 1)

      isp = client.isps.create!(title: "2026 ISP", isp_template: template, starts_on: Date.new(2026, 1, 1))

      expect(isp.objectives.pluck(:title, :category)).to eq([
        ["Meal Prep", "Daily Living"],
        ["Transit", "Community"],
      ])
      expect(isp.next_review_on).to eq(Date.new(2026, 4, 1))
    end
  end

  describe "quarterly review cadence" do
    it "advances next_review_on when a completed review is saved" do
      isp = client.isps.create!(title: "2026 ISP", starts_on: Date.new(2026, 1, 1), review_cadence: :quarterly)

      isp.reviews.create!(reviewed_on: Date.new(2026, 4, 1), quarter_label: "Q1 2026", status: :completed)

      expect(isp.reload.next_review_on).to eq(Date.new(2026, 7, 1))
    end
  end
end
