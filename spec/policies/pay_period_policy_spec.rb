require "rails_helper"

RSpec.describe PayPeriodPolicy, type: :policy do
  let(:record) { PayPeriod.new }
  let(:queue_user) { stub_employee_user(job_title_roles: [[:index, Timesheet]]) }
  let(:own_timesheet_user) { stub_employee_user(job_title_roles: [[:show, Timesheet]]) }
  let(:updater_user) { stub_employee_user(job_title_roles: [[:update, Timesheet]]) }
  let(:plain_employee) { stub_employee_user }

  def policy_for(user)
    described_class.new(user, record)
  end

  %i[index? show?].each do |predicate|
    describe "##{predicate}" do
      it "allows admin, queue access, and review access" do
        [stub_admin_user, queue_user, updater_user].each do |user|
          expect(policy_for(user).public_send(predicate)).to be(true)
        end
      end

      it "denies own-timesheet-only employees, employees without timesheet grants, and clients" do
        expect(policy_for(own_timesheet_user).public_send(predicate)).to be(false)
        expect(policy_for(plain_employee).public_send(predicate)).to be(false)
        expect(policy_for(stub_client_user).public_send(predicate)).to be(false)
      end
    end
  end

  %i[update? finalize? export?].each do |predicate|
    describe "##{predicate}" do
      it "allows admin and timesheet queue access" do
        expect(policy_for(stub_admin_user).public_send(predicate)).to be(true)
        expect(policy_for(queue_user).public_send(predicate)).to be(true)
      end

      it "denies review-only access" do
        expect(policy_for(own_timesheet_user).public_send(predicate)).to be(false)
        expect(policy_for(updater_user).public_send(predicate)).to be(false)
      end

      it "denies a client" do
        expect(policy_for(stub_client_user).public_send(predicate)).to be(false)
      end
    end
  end

  describe "#director_access?" do
    it "matches timesheet queue update access" do
      expect(policy_for(stub_admin_user).director_access?).to be(true)
      expect(policy_for(queue_user).director_access?).to be(true)
      expect(policy_for(updater_user).director_access?).to be(false)
      expect(policy_for(own_timesheet_user).director_access?).to be(false)
    end
  end

  describe "#facilitator_approve?" do
    it "allows facilitators with timesheet update and no queue index" do
      expect(policy_for(updater_user).facilitator_approve?).to be(true)
    end

    it "denies queue index holders" do
      expect(policy_for(queue_user).facilitator_approve?).to be(false)
      expect(policy_for(stub_admin_user).facilitator_approve?).to be(true)
    end
  end

  describe "#create_adjustment?" do
    it "is reserved for admins" do
      expect(policy_for(stub_admin_user).create_adjustment?).to be(true)
      expect(policy_for(queue_user).create_adjustment?).to be(false)
    end
  end

  describe "Scope" do
    let(:relation) { instance_double(ActiveRecord::Relation, all: :everything, none: :nothing) }

    def resolve_for(user)
      described_class::Scope.new(user, relation).resolve
    end

    it "includes every period for admin, queue, and review users" do
      [stub_admin_user, queue_user, updater_user].each do |user|
        expect(resolve_for(user)).to eq(:everything)
      end
    end

    it "is empty for own-timesheet-only employees, employees without timesheet grants, and clients" do
      expect(resolve_for(own_timesheet_user)).to eq(:nothing)
      expect(resolve_for(plain_employee)).to eq(:nothing)
      expect(resolve_for(stub_client_user)).to eq(:nothing)
    end
  end
end
