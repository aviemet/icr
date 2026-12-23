require "rails_helper"

RSpec.describe IncidentReportPolicy, type: :policy do
  describe ".scope" do
    before do
      @admin_user = create(:user).tap { |user| user.add_role(:admin) }
      @employee = create(:employee, :employed)
      @employee_user = create(:user, person: create(:person, employee: @employee))
      @client = create(:client)
      @client_user = create(:user, person: create(:person, client: @client))
    end

    it "returns all incident reports for admin" do
      create_list(:incident_report, 3)
      scope = Pundit.policy_scope(@admin_user, IncidentReport)
      expect(scope.count).to eq(3)
    end

    it "returns all incident reports for employee with index permission" do
      job_title = create(:job_title)
      job_title.add_role(:index, IncidentReport)
      @employee.assign_job_title(job_title)
      @employee.reload

      create_list(:incident_report, 3)
      scope = Pundit.policy_scope(@employee_user, IncidentReport)
      expect(scope.count).to eq(3)
    end

    it "returns only reports where employee is reported_by or reported_to" do
      report_by = create(:incident_report, reported_by_employee: @employee)
      report_to = create(:incident_report, reported_to_employee: @employee)
      other_report = create(:incident_report)

      scope = Pundit.policy_scope(@employee_user, IncidentReport)
      expect(scope).to include(report_by)
      expect(scope).to include(report_to)
      expect(scope).not_to include(other_report)
    end

    it "returns only reports for client" do
      report = create(:incident_report, client: @client)
      other_report = create(:incident_report)

      scope = Pundit.policy_scope(@client_user, IncidentReport)
      expect(scope).to include(report)
      expect(scope).not_to include(other_report)
    end

    it "returns none for user without person" do
      user = create(:user, person: nil)
      create_list(:incident_report, 3)
      scope = Pundit.policy_scope(user, IncidentReport)
      expect(scope.count).to eq(0)
    end
  end

  permissions :index? do
    it "allows admin" do
      expect(described_class.new(stub_admin_user, IncidentReport.new)).to authorize(:index)
    end
  end

  permissions :show? do
    it "allows admin" do
      expect(described_class.new(stub_admin_user, IncidentReport.new)).to authorize(:show)
    end
  end

  permissions :update?, :destroy?, :finalize? do
    it "allows admin on an open report" do
      report = build_stubbed(:incident_report, finalized_at: nil)
      expect(described_class.new(stub_admin_user, report)).to authorize(:update)
      expect(described_class.new(stub_admin_user, report)).to authorize(:destroy)
      expect(described_class.new(stub_admin_user, report)).to authorize(:finalize)
    end

    it "denies update destroy and finalize on a finalized report" do
      report = build_stubbed(:incident_report, finalized_at: Time.current)
      expect(described_class.new(stub_admin_user, report)).not_to authorize(:update)
      expect(described_class.new(stub_admin_user, report)).not_to authorize(:destroy)
      expect(described_class.new(stub_admin_user, report)).not_to authorize(:finalize)
    end
  end

  permissions :escalate_to_sir? do
    it "allows admin on an open FIR" do
      report = build_stubbed(:incident_report, report_type: "fir", finalized_at: nil)
      expect(described_class.new(stub_admin_user, report)).to authorize(:escalate_to_sir)
    end

    it "denies escalation on an SIR or finalized FIR" do
      sir = build_stubbed(:incident_report, report_type: "sir", finalized_at: nil)
      finalized_fir = build_stubbed(:incident_report, report_type: "fir", finalized_at: Time.current)
      expect(described_class.new(stub_admin_user, sir)).not_to authorize(:escalate_to_sir)
      expect(described_class.new(stub_admin_user, finalized_fir)).not_to authorize(:escalate_to_sir)
    end
  end
end
