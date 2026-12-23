require "rails_helper"

# == Schema Information
#
# Table name: client_isps
#
#  id                        :uuid             not null, primary key
#  ends_on                   :date
#  next_review_on            :date
#  notes                     :text
#  person_centered_summary   :text
#  review_cadence            :integer          default("quarterly"), not null
#  starts_on                 :date
#  status                    :integer          default("draft"), not null
#  strengths_and_preferences :text
#  title                     :string           not null
#  created_at                :datetime         not null
#  updated_at                :datetime         not null
#  client_id                 :uuid             not null
#  isp_template_id           :uuid
#
# Indexes
#
#  index_client_isps_on_client_id             (client_id)
#  index_client_isps_on_client_id_and_status  (client_id,status)
#  index_client_isps_on_isp_template_id       (isp_template_id)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (isp_template_id => isp_templates.id) ON DELETE => nullify
#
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
