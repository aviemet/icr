require "rails_helper"

RSpec.describe ShiftTemplatePolicy, type: :policy do
  permissions :index?, :show? do
    it "allows admin" do
      expect(described_class.new(stub_admin_user, ShiftTemplate.new)).to authorize(:index)
      expect(described_class.new(stub_admin_user, ShiftTemplate.new)).to authorize(:show)
    end

    it "allows an employed user" do
      user = stub_employee_user
      expect(described_class.new(user, ShiftTemplate.new)).to authorize(:index)
    end
  end

  permissions :create?, :update?, :destroy?, :apply? do
    it "allows admin" do
      expect(described_class.new(stub_admin_user, ShiftTemplate.new)).to authorize(:create)
      expect(described_class.new(stub_admin_user, ShiftTemplate.new)).to authorize(:apply)
    end

    it "allows a job title with calendar event create" do
      user = stub_employee_user
      job_title = stub_job_title
      allow(user).to receive_messages(person: instance_double(Person, agency_role: "Employee", client: nil, employee: instance_double(Employee, job_title: job_title)))
      allow(job_title).to receive(:has_role?).with(:create, Calendar::Event).and_return(true)

      policy = described_class.new(user, ShiftTemplate.new)
      expect(policy).to authorize(:create)
      expect(policy).to authorize(:apply)
    end
  end
end
