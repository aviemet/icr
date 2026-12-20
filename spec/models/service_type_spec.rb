# == Schema Information
#
# Table name: service_types
#
#  id                     :uuid             not null, primary key
#  active                 :boolean          default(TRUE), not null
#  allows_shift_notes     :boolean          default(FALSE), not null
#  assignable             :boolean          default(TRUE), not null
#  bar_left_color         :string
#  bar_right_color        :string
#  billable               :boolean          default(TRUE), not null
#  border_left_color      :string
#  color                  :string           default("#2F6FED"), not null
#  counts_toward_coverage :boolean          default(TRUE), not null
#  name                   :string           not null
#  payable                :boolean          default(TRUE), not null
#  position               :integer          default(0), not null
#  requires_notes         :boolean          default(FALSE), not null
#  slug                   :string           not null
#  system                 :boolean          default(FALSE), not null
#  tracks_mileage         :boolean          default(FALSE), not null
#  created_at             :datetime         not null
#  updated_at             :datetime         not null
#
# Indexes
#
#  index_service_types_on_active    (active)
#  index_service_types_on_name      (name) UNIQUE
#  index_service_types_on_position  (position)
#  index_service_types_on_slug      (slug) UNIQUE
#
require "rails_helper"

RSpec.describe ServiceType, type: :model do
  describe ".assignable" do
    it "includes only assignable service types" do
      assignable = create(:service_type, name: "Assignable #{SecureRandom.hex(4)}", assignable: true)
      excluded = create(:service_type, name: "Leave #{SecureRandom.hex(4)}", assignable: false)

      expect(described_class.assignable).to include(assignable)
      expect(described_class.assignable).not_to include(excluded)
    end
  end

  describe "validations" do
    it "requires a unique name and slug" do
      create(:service_type, name: "Personal Care")
      duplicate = build(:service_type, name: "Personal Care")

      expect(duplicate).not_to be_valid
      expect(duplicate.errors[:name]).to be_present
    end

    it "requires a hex color" do
      service_type = build(:service_type, color: "blue")

      expect(service_type).not_to be_valid
      expect(service_type.errors[:color]).to be_present
    end

    it "requires hex colors for the left border and both bars when present" do
      service_type = build(:service_type, border_left_color: "red", bar_left_color: "blue", bar_right_color: "#12")

      expect(service_type).not_to be_valid
      expect(service_type.errors[:border_left_color]).to be_present
      expect(service_type.errors[:bar_left_color]).to be_present
      expect(service_type.errors[:bar_right_color]).to be_present
    end

    it "stores blank adornment colors as nil" do
      service_type = create(
        :service_type,
        border_left_color: "#0B7A75",
        bar_left_color: "#E8590C",
        bar_right_color: "#7048E8",
      )

      service_type.update!(border_left_color: "", bar_left_color: " ", bar_right_color: "")

      expect(service_type.reload.border_left_color).to be_nil
      expect(service_type.bar_left_color).to be_nil
      expect(service_type.bar_right_color).to be_nil
    end

    it "allows active types with neither billable nor payable" do
      service_type = build(:service_type, active: true, billable: false, payable: false)

      expect(service_type).to be_valid
    end
  end

  describe "#remove" do
    it "destroys a type that nothing uses" do
      service_type = create(:service_type)

      expect(service_type.remove).to eq(:destroyed)
      expect(described_class.exists?(service_type.id)).to be(false)
    end

    it "archives a type that a shift uses so past shifts keep it" do
      service_type = create(:service_type)
      shift = create(:shift, service_type: service_type)

      expect(service_type.remove).to eq(:archived)
      expect(service_type.reload.active).to be(false)
      expect(shift.reload.service_type).to eq(service_type)
    end

    it "archives a system type instead of destroying it" do
      service_type = described_class.find_by(slug: "regular") || create(:service_type, :system)
      service_type.update!(system: true) unless service_type.system?

      expect(service_type.remove).to eq(:archived)
      expect(service_type.reload.active).to be(false)
    end
  end

  describe "system protection" do
    it "prevents destroying system types" do
      service_type = described_class.find_by(slug: "regular") || create(:service_type, :system)
      service_type.update!(system: true) unless service_type.system?

      expect(service_type.destroy).to be(false)
      expect(described_class.exists?(service_type.id)).to be(true)
    end
  end

  describe ".default" do
    it "prefers the regular active type" do
      create(:service_type, name: "Other Work #{SecureRandom.hex(4)}")
      regular = described_class.find_by(slug: "regular") || create(:service_type, :system)

      expect(described_class.default).to eq(regular)
    end
  end
end
