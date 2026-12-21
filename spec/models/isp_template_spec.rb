require "rails_helper"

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
