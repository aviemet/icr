require "rails_helper"

# == Schema Information
#
# Table name: isp_templates
#
#  id             :uuid             not null, primary key
#  active         :boolean          default(TRUE), not null
#  description    :text
#  name           :string           not null
#  position       :integer          default(0), not null
#  review_cadence :integer          default("quarterly"), not null
#  slug           :string           not null
#  created_at     :datetime         not null
#  updated_at     :datetime         not null
#
# Indexes
#
#  index_isp_templates_on_active  (active)
#  index_isp_templates_on_name    (name) UNIQUE
#  index_isp_templates_on_slug    (slug) UNIQUE
#
RSpec.describe IspTemplate do
  describe "#remove" do
    it "destroys an unused template" do
      template = described_class.create!(name: "Annual ISP", review_cadence: :quarterly)

      expect(template.remove).to eq(:destroyed)
      expect(described_class.exists?(template.id)).to be(false)
    end

    it "archives a template referenced by a client ISP" do
      client = create(:client)
      template = described_class.create!(name: "Standard ISP", review_cadence: :quarterly)
      client.isps.create!(title: "2026 Plan", isp_template: template)

      expect(template.remove).to eq(:archived)
      expect(template.reload.active).to be(false)
    end
  end
end
