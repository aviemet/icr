require "rails_helper"

RSpec.describe ApplicationPolicy, "#settings_manager?", type: :policy do
  let(:manager) { stub_employee_user(job_title_roles: [[:index, Setting]]) }
  let(:regular_employee) { stub_employee_user }

  describe CompanyPolicy do
    it "grants every action to admins and Setting index titles" do
      [stub_admin_user, manager].each do |user|
        policy = described_class.new(user, Company.new)
        expect(policy).to authorize(:show)
        expect(policy).to authorize(:update)
      end
    end

    it "denies other employees" do
      expect(described_class.new(regular_employee, Company.new)).not_to authorize(:show)
    end
  end

  describe Employee::JobTitlePolicy do
    it "grants a Setting index title full job title management" do
      policy = described_class.new(manager, Employee::JobTitle.new)
      expect(policy).to authorize(:index)
      expect(policy).to authorize(:create)
      expect(policy).to authorize(:update)
      expect(policy).to authorize(:destroy)
    end

    it "denies other employees" do
      expect(described_class.new(regular_employee, Employee::JobTitle.new)).not_to authorize(:index)
    end
  end

  describe Employee::DepartmentPolicy do
    it "grants a Setting index title full department management" do
      policy = described_class.new(manager, Employee::Department.new)
      expect(policy).to authorize(:index)
      expect(policy).to authorize(:update)
    end

    it "denies other employees" do
      expect(described_class.new(regular_employee, Employee::Department.new)).not_to authorize(:index)
    end
  end

  describe PersonPolicy do
    it "lets a Setting index title view people but not edit them" do
      policy = described_class.new(manager, Person.new)
      expect(policy).to authorize(:index)
      expect(policy).to authorize(:show)
      expect(policy).not_to authorize(:update)
      expect(policy).not_to authorize(:destroy)
    end

    it "denies other employees" do
      expect(described_class.new(regular_employee, Person.new)).not_to authorize(:index)
    end
  end

  describe AdminSecurityPolicy do
    it "lets a Setting index title view security settings" do
      expect(described_class.new(manager, :admin_security)).to authorize(:show)
    end

    it "reserves updates for admins" do
      expect(described_class.new(manager, :admin_security)).not_to authorize(:update)
      expect(described_class.new(stub_admin_user, :admin_security)).to authorize(:update)
    end

    it "denies other employees" do
      expect(described_class.new(regular_employee, :admin_security)).not_to authorize(:show)
    end
  end

  describe "Employee::JobTitlePolicy::Scope" do
    it "returns every job title for a Setting index title" do
      manager_title = create(:job_title)
      manager_title.add_role(:index, Setting)
      other_title = create(:job_title)
      employee = create(:employee, :employed)
      employee.assign_job_title(manager_title)
      employee.reload
      user = create(:user, person: employee.person)

      scope = Employee::JobTitlePolicy::Scope.new(user, Employee::JobTitle).resolve

      expect(scope).to include(manager_title, other_title)
    end
  end
end
