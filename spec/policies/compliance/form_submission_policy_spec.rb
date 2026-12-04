require "rails_helper"

RSpec.describe Compliance::FormSubmissionPolicy, type: :policy do
  let(:household) { create(:household) }
  let(:client) { create(:client) }
  let(:other_client) { create(:client) }
  let(:facilitator) { create(:employee) }
  let(:facilitator_roles) do
    [
      [:index, Compliance::FormSubmission],
      [:show, Compliance::FormSubmission],
      [:update, Compliance::FormSubmission],
    ]
  end

  let!(:caseload) { create(:clients_manager, manager: facilitator, client: client) }
  let!(:household_submission) { create(:compliance_form_submission, household: household) }
  let!(:own_client_submission) { create(:compliance_form_submission, :for_client, client: client) }
  let!(:foreign_submission) { create(:compliance_form_submission, :for_client, client: other_client) }

  before { create(:households_client, household: household, client: client) }

  def user_with(roles, employee: facilitator)
    allow(employee).to receive(:job_title).and_return(stub_job_title(roles: roles))
    stub_employee_user(employee: employee)
  end

  def policy_for(user, record)
    described_class.new(user, record)
  end

  describe "caseload-limited facilitator" do
    let(:user) { user_with(facilitator_roles) }

    it "can show and update submissions for a managed client or that client's household" do
      [own_client_submission, household_submission].each do |submission|
        expect(policy_for(user, submission).show?).to be(true)
        expect(policy_for(user, submission).update?).to be(true)
        expect(policy_for(user, submission).submit?).to be(true)
      end
    end

    it "cannot show or update a submission outside the caseload" do
      expect(policy_for(user, foreign_submission).show?).to be(false)
      expect(policy_for(user, foreign_submission).update?).to be(false)
    end

    it "cannot close even inside the caseload" do
      expect(policy_for(user, own_client_submission).close?).to be(false)
    end

    it "ignores caseload rows that have ended" do
      caseload.update_columns(starts_at: 3.days.ago, ends_at: 1.day.ago) # rubocop:disable Rails/SkipsModelValidations

      expect(policy_for(user, own_client_submission).show?).to be(false)
    end

    it "scopes the queue to the caseload" do
      resolved = described_class::Scope.new(user, Compliance::FormSubmission).resolve

      expect(resolved).to contain_exactly(household_submission, own_client_submission)
    end
  end

  describe "director with Client index" do
    let(:user) { user_with(facilitator_roles + [[:index, Client]], employee: create(:employee)) }

    it "reaches every submission and can close" do
      expect(policy_for(user, foreign_submission).show?).to be(true)
      expect(policy_for(user, foreign_submission).update?).to be(true)
      expect(policy_for(user, foreign_submission).close?).to be(true)
    end

    it "scopes the queue to everything" do
      resolved = described_class::Scope.new(user, Compliance::FormSubmission).resolve

      expect(resolved).to include(household_submission, own_client_submission, foreign_submission)
    end
  end

  describe "employee without the submission grants" do
    let(:user) { user_with([]) }

    it "is denied every action and sees an empty queue" do
      %i[index? show? create? update? destroy? submit? close?].each do |predicate|
        expect(policy_for(user, own_client_submission).public_send(predicate)).to be(false)
      end
      expect(described_class::Scope.new(user, Compliance::FormSubmission).resolve).to be_empty
    end
  end

  describe "admin" do
    it "can do everything and sees every submission" do
      admin = stub_admin_user

      expect(policy_for(admin, foreign_submission).close?).to be(true)
      expect(described_class::Scope.new(admin, Compliance::FormSubmission).resolve).to include(foreign_submission)
    end
  end

  describe "employee with no employee record on the person" do
    it "cannot reach caseload-gated actions" do
      person = instance_double(Person, employee: nil, client: nil, agency_role: "Employee", employee?: false)
      user = instance_double(User, has_role?: false, person: person)

      expect(policy_for(user, own_client_submission).show?).to be(false)
    end
  end
end
