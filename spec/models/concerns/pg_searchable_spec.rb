require "rails_helper"

RSpec.describe PgSearchable do
  describe ".dynamic_search" do
    it "matches a single field by prefix and ignores accents" do
      match = create(:category, categorizable_type: "Vendor", name: "Cafe Supplies", description: "unrelated")
      create(:category, categorizable_type: "Vendor", name: "Plumbing", description: "unrelated")

      expect(Category.dynamic_search("Café", :name)).to contain_exactly(match)
      expect(Category.dynamic_search("Cafe Sup", :name)).to contain_exactly(match)
    end

    it "does not match text that lives only in another field" do
      create(:category, categorizable_type: "Vendor", name: "Plumbing", description: "keyword-xyz")

      expect(Category.dynamic_search("keyword", :name)).to be_empty
    end

    it "reuses the generated scope on a second call" do
      create(:category, categorizable_type: "Vendor", name: "Alpha")

      2.times { expect(Category.dynamic_search("Alp", :name).count).to eq(1) }
    end
  end

  describe ".multi_field_search" do
    it "matches on any of the given fields" do
      by_name = create(:category, categorizable_type: "Vendor", name: "Zebra", description: "plain")
      by_description = create(:category, categorizable_type: "Vendor", name: "Quartz", description: "zebra crossing")
      create(:category, categorizable_type: "Vendor", name: "Basalt", description: "plain")

      expect(Category.multi_field_search("zebra", [:name, :description])).to contain_exactly(by_name, by_description)
    end
  end
end
