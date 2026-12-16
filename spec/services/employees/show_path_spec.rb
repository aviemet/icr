require "rails_helper"

RSpec.describe Employees::ShowPath do
  describe ".call" do
    it "returns the applicants path for pipeline statuses" do
      employee = build_stubbed(:employee, status: :applicant, slug: "ada")

      expect(described_class.call(employee)).to eq("/employees/applicants/ada")
    end

    it "returns the employees path for workforce statuses" do
      employee = build_stubbed(:employee, status: :employed, slug: "ada")

      expect(described_class.call(employee)).to eq("/employees/ada")
    end

    it "appends a tab query when provided" do
      employee = build_stubbed(:employee, status: :offered, slug: "ada")

      expect(described_class.call(employee, tab: "hiring")).to eq("/employees/applicants/ada?tab=hiring")
    end
  end

  describe ".status_path" do
    it "nests status under applicants for pipeline employees" do
      employee = build_stubbed(:employee, status: :withdrawn, slug: "ada")

      expect(described_class.status_path(employee)).to eq("/employees/applicants/ada/status")
    end
  end
end
