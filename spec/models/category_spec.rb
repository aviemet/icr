# == Schema Information
#
# Table name: categories
#
#  id                     :uuid             not null, primary key
#  active                 :boolean          default(TRUE), not null
#  categorizable_type     :string           not null
#  counts_toward_coverage :boolean          default(FALSE), not null
#  description            :text
#  name                   :string           not null
#  slug                   :string           not null
#  system                 :boolean          default(FALSE), not null
#  created_at             :datetime         not null
#  updated_at             :datetime         not null
#  parent_id              :uuid
#
# Indexes
#
#  index_categories_on_active                       (active)
#  index_categories_on_name_and_categorizable_type  (name,categorizable_type) UNIQUE
#  index_categories_on_parent_id                    (parent_id)
#  index_categories_on_slug                         (slug) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (parent_id => categories.id)
#
require "rails_helper"

RSpec.describe Category do
  describe "Validations" do
    it "is valid with valid attributes" do
      expect(build(:category)).to be_valid
    end

    it "is invalid with missing attributes" do
      %i(name categorizable_type).each do |attr|
        expect(build(:category, attr => nil)).not_to be_valid
      end
    end

    it "is invalid with invalid categorizable type" do
      expect(build(:category, { categorizable_type: "Invalid" })).not_to be_valid
    end

    it "enforces uniquess of :name across :categorizable_type" do
      name = "Example"
      create(:category, { name:, categorizable_type: "Contact::Address" })

      expect(build(:category, { name:, categorizable_type: "Contact::Address" })).not_to be_valid
      expect(build(:category, { name:, categorizable_type: "Contact::Email" })).to be_valid
    end

    it { is_expected.to validate_uniqueness_of(:name).scoped_to(:categorizable_type).with_message(I18n.t("categories.validations.uniqueness")) }
  end

  describe "system protection" do
    let(:category) { create(:category, categorizable_type: "Calendar::Event", system: true) }

    it "keeps system names fixed" do
      expect(category.update(name: "Renamed")).to be(false)
      expect(category.reload.name).not_to eq("Renamed")
    end

    it "allows toggling counts_toward_coverage" do
      expect(category.update(counts_toward_coverage: true)).to be(true)
      expect(category.reload.counts_toward_coverage).to be(true)
    end
  end

  describe "removal" do
    let(:calendar_type) { "Calendar::Event" }

    it "keeps system categories out of every removal path" do
      category = create(:category, categorizable_type: calendar_type, system: true)

      expect(category.remove).to be(false)
      expect(category.update(active: false)).to be(false)
      expect(category.reload).to be_active
      expect(described_class.exists?(category.id)).to be(true)
    end

    it "destroys an unused category" do
      category = create(:category, categorizable_type: calendar_type)

      expect(category.remove).to eq(:destroyed)
      expect(described_class.exists?(category.id)).to be(false)
    end

    it "archives a category that events use and keeps them pointing at it" do
      category = create(:category, categorizable_type: calendar_type)
      event = create(:calendar_event, category_id: category.id)

      expect(category).to be_in_use
      expect(category.remove).to eq(:archived)
      expect(category.reload.active).to be(false)
      expect(event.reload.category).to eq(category)
    end

    it "treats a category used only by a shift as in use" do
      category = create(:category, categorizable_type: calendar_type)
      shift = create(:shift)
      shift.update_columns(category_id: category.id) # rubocop:disable Rails/SkipsModelValidations

      expect(category).to be_in_use
    end

    it "refuses a direct destroy while records use the category" do
      category = create(:category, categorizable_type: "Vendor")
      create(:vendor, category: category)

      expect(category.destroy).to be(false)
      expect(category.errors[:base]).to include(I18n.t("categories.errors.in_use"))
    end

    it "limits the active scope to categories that are not archived" do
      archived = create(:category, categorizable_type: calendar_type, active: false)
      live = create(:category, categorizable_type: calendar_type)

      expect(described_class.active).to include(live)
      expect(described_class.active).not_to include(archived)
    end
  end

  describe "Associations" do
    it { is_expected.to belong_to(:parent).class_name("Category").optional }
    it { is_expected.to have_many(:subcategories).class_name("Category").with_foreign_key("parent_id").dependent(:destroy) }
  end

  describe "Search methods" do
    describe "#records" do
      it "fetches only the records in its category" do
        category_type = "Vendor"
        category = create(:category, { categorizable_type: category_type })
        vendors = create_list(:vendor, 5, { category: })
        other_vendor = create(:vendor)

        expect(category.records).to include(*vendors)
        expect(category.records).not_to include(other_vendor)
      end
    end

    describe "#qty" do
      it "returns the number of records with the category" do
        category_type = "Vendor"
        category = create(:category, { categorizable_type: category_type })
        vendors = create_list(:vendor, 5, { category: })

        expect(category.qty).to eq(vendors.count)
      end
    end

    describe "#type" do
      it "returns the class of the category type" do
        category = build_stubbed(:category, { categorizable_type: "Vendor" })

        expect(category.type).to be(Vendor)
      end
    end

  end

  describe "Hierarchy" do
    it "allows parent-child relationships" do
      parent_category = create(:category)
      child_category = create(:category, parent: parent_category)

      expect(child_category.parent).to eq(parent_category)
      expect(parent_category.subcategories).to include(child_category)
    end
  end

  describe "#to_s" do
    it "returns formatted string with type and name" do
      category = build(:category, categorizable_type: "Calendar::Event", name: "Meeting")
      expect(category.to_s).to eq("Calendar Event - Meeting")
    end
  end

end
