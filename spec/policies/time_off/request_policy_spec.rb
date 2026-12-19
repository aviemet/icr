# frozen_string_literal: true

require "rails_helper"

RSpec.describe TimeOff::RequestPolicy do
  it "allows the primary manager with approve grant to approve a report request" do
    roles = [
      [:approve, TimeOff::Request],
      [:show, TimeOff::Request],
      [:create, TimeOff::Request],
      [:update, TimeOff::Request],
    ]
    manager = instance_double(Employee, id: 1, job_title: stub_job_title(roles: roles))
    employee = build_stubbed(:employee)
    allow(employee).to receive(:primary_manager_assignment).and_return(double(manager_id: manager.id))
    request = instance_double(TimeOff::Request, employee: employee)
    user = stub_employee_user(employee: manager)
    expect(described_class.new(user, request).approve?).to be(true)
  end

  it "denies approve when the actor is not the primary manager and lacks index" do
    roles = [[:approve, TimeOff::Request], [:show, TimeOff::Request]]
    employee = build_stubbed(:employee)
    allow(employee).to receive(:primary_manager_assignment).and_return(double(manager_id: 1))
    other_employee = instance_double(Employee, id: 2, job_title: stub_job_title(roles: roles))
    request = instance_double(TimeOff::Request, employee: employee)
    user = stub_employee_user(employee: other_employee)
    expect(described_class.new(user, request).approve?).to be(false)
  end

  it "treats class-level approve? as availability of the approval surface for an approve-grant holder" do
    user = stub_employee_user(job_title_roles: [[:approve, TimeOff::Request]])

    expect(described_class.new(user, TimeOff::Request).approve?).to be(true)
  end

  it "denies class-level approve? without the approve grant" do
    user = stub_employee_user(job_title_roles: [[:show, TimeOff::Request]])

    expect(described_class.new(user, TimeOff::Request).approve?).to be(false)
  end

  describe "#show_for_employee?" do
    it "allows employees to view their own time off" do
      employee = instance_double(Employee, id: 7, job_title: stub_job_title(roles: []))
      user = stub_employee_user(employee: employee)

      expect(described_class.new(user, TimeOff::Request).show_for_employee?(employee)).to be(true)
    end

    it "allows a manager to view a managed employee's time off" do
      manager = create(:employee, :employed)
      employee = create(:employee, :employed)
      create(:employees_manager, employee: employee, manager: manager, primary: true)
      user = stub_employee_user(employee: manager)

      expect(described_class.new(user, TimeOff::Request).show_for_employee?(employee)).to be(true)
    end

    it "allows an index holder to view any employee's time off" do
      viewer = instance_double(Employee, id: 9, job_title: stub_job_title(roles: [[:index, TimeOff::Request]]))
      user = stub_employee_user(employee: viewer)
      employee = instance_double(Employee, id: 2, job_title: stub_job_title(roles: []))

      expect(described_class.new(user, TimeOff::Request).show_for_employee?(employee)).to be(true)
    end

    it "denies an unrelated employee" do
      viewer = create(:employee, :employed)
      employee = create(:employee, :employed)
      user = stub_employee_user(employee: viewer)

      expect(described_class.new(user, TimeOff::Request).show_for_employee?(employee)).to be(false)
    end

    it "allows an admin" do
      employee = instance_double(Employee, id: 2, job_title: stub_job_title(roles: []))

      expect(described_class.new(stub_admin_user, TimeOff::Request).show_for_employee?(employee)).to be(true)
    end
  end

  describe "#approve_for_employee?" do
    it "allows the primary manager with the approve grant" do
      manager = instance_double(Employee, id: 1, job_title: stub_job_title(roles: [[:approve, TimeOff::Request]]))
      employee = build_stubbed(:employee)
      allow(employee).to receive(:primary_manager_assignment).and_return(double(manager_id: manager.id))
      user = stub_employee_user(employee: manager)

      expect(described_class.new(user, TimeOff::Request).approve_for_employee?(employee)).to be(true)
    end

    it "denies an approve holder who is not the primary manager and lacks index" do
      viewer = instance_double(Employee, id: 3, job_title: stub_job_title(roles: [[:approve, TimeOff::Request]]))
      employee = build_stubbed(:employee)
      allow(employee).to receive(:primary_manager_assignment).and_return(double(manager_id: 1))
      user = stub_employee_user(employee: viewer)

      expect(described_class.new(user, TimeOff::Request).approve_for_employee?(employee)).to be(false)
    end
  end

  describe "#cancel?" do
    let(:roles) { [[:update, TimeOff::Request]] }
    let(:requester) { instance_double(Employee, id: 7, job_title: stub_job_title(roles: roles)) }
    let(:user) { stub_employee_user(employee: requester) }

    it "allows the requester to cancel a pending request" do
      request = instance_double(TimeOff::Request, employee_id: 7, pending?: true)

      expect(described_class.new(user, request).cancel?).to be(true)
    end

    it "denies cancelling a reviewed request" do
      request = instance_double(TimeOff::Request, employee_id: 7, pending?: false)

      expect(described_class.new(user, request).cancel?).to be(false)
    end

    it "denies cancelling someone else's request" do
      request = instance_double(TimeOff::Request, employee_id: 8, pending?: true)

      expect(described_class.new(user, request).cancel?).to be(false)
    end
  end
end
