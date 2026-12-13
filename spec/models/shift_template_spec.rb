# == Schema Information
#
# Table name: shift_templates
#
#  id           :uuid             not null, primary key
#  name         :string
#  created_at   :datetime         not null
#  updated_at   :datetime         not null
#  client_id    :uuid
#  household_id :uuid
#
# Indexes
#
#  index_shift_templates_on_client_id     (client_id)
#  index_shift_templates_on_household_id  (household_id)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (household_id => households.id)
#
require "rails_helper"

RSpec.describe ShiftTemplate, type: :model do
  let(:client) { create(:client) }

  describe "validations" do
    it "is valid with valid attributes" do
      template = build(:shift_template, client: client)
      expect(template).to be_valid
    end

    it "is invalid without a name" do
      expect(build(:shift_template, client: client, name: nil)).not_to be_valid
    end
  end

  describe "#duplicate" do
    it "creates a copy of the template with a new name" do
      original = create(:shift_template, client: client, name: "Original Template")
      create(:shift_template_entry, employee: create(:employee), shift_template: original)

      copy = original.duplicate

      expect(copy).to be_persisted
      expect(copy.name).to eq("Original Template (Copy)")
      expect(copy.shift_template_entries.count).to eq(1)
    end
  end

  describe "#check_conflicts" do
    it "returns empty array when no conflicts exist" do
      template = create(:shift_template, client: client)
      create(:shift_template_entry,
        employee: create(:employee),
        shift_template: template,
        starts_at: "09:00",
        ends_at: "17:00",)
      create(:shift_template_entry,
        employee: create(:employee),
        shift_template: template,
        starts_at: "17:00",
        ends_at: "23:00",)

      expect(template.check_conflicts).to be_empty
    end

    it "treats a midnight end as the next day and allows the following morning shift" do
      template = create(:shift_template, client: client)
      create(:shift_template_entry,
        employee: create(:employee),
        shift_template: template,
        day_of_week: 1,
        starts_at: "16:00",
        ends_at: "00:00",)
      create(:shift_template_entry,
        employee: create(:employee),
        shift_template: template,
        day_of_week: 2,
        starts_at: "00:00",
        ends_at: "08:00",)

      expect(template.check_conflicts).to be_empty
    end

    it "detects a week-boundary overnight that wraps onto the first morning" do
      template = create(:shift_template, client: client)
      entry1 = create(:shift_template_entry,
        employee: create(:employee),
        shift_template: template,
        day_of_week: 6,
        starts_at: "22:00",
        ends_at: "06:00",)
      entry2 = create(:shift_template_entry,
        employee: create(:employee),
        shift_template: template,
        day_of_week: 0,
        starts_at: "00:00",
        ends_at: "06:00",)

      expect(template.check_conflicts).to include(contain_exactly(entry1, entry2))
    end

    it "detects overlapping shifts" do
      template = create(:shift_template, client: client)
      entry1 = create(:shift_template_entry,
        employee: create(:employee),
        shift_template: template,
        starts_at: "09:00",
        ends_at: "17:00",)
      entry2 = create(:shift_template_entry,
        employee: create(:employee),
        shift_template: template,
        starts_at: "16:00",
        ends_at: "23:00",)

      conflicts = template.check_conflicts
      expect(conflicts).to include(contain_exactly(entry1, entry2))
    end
  end
end
